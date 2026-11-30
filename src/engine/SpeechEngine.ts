/**
 * CODEVOICE Speech Intelligence Engine
 *
 * Self-contained modular speech recognition architecture:
 * - Local offline: Transformers.js Whisper in a Web Worker
 * - Native: Browser Web Speech API
 * - Cloud: Abstract adapter via secure backend proxy
 * - Hybrid controller with fallback logic
 *
 * This avoids external packages with broken worker references.
 */

import type { EngineMode, RecognitionStatus, RecognitionTelemetry } from '../types';

export interface SpeechEngineEvents {
  onStatusChange: (status: RecognitionStatus, detail?: string) => void;
  onTranscript: (text: string, isInterim: boolean) => void;
  onFinalTranscript: (text: string, confidence: number) => void;
  onModelProgress: (progress: number, status: string) => void;
  onTelemetry: (telemetry: RecognitionTelemetry) => void;
  onError: (error: Error) => void;
}

export interface CloudSpeechAdapter {
  readonly name: string;
  readonly isConfigured: boolean;
  recognize(audio: AudioBuffer, language: string): Promise<{ text: string; confidence: number }>;
  shutdown(): void;
}

type NativeEngine = {
  recognition: any;
  boundOnResult: (e: any) => void;
  boundOnError: (e: any) => void;
};

export class SpeechEngineController {
  private mode: EngineMode = 'local';
  private status: RecognitionStatus = 'idle';
  private cloudAdapter: CloudSpeechAdapter | null = null;
  private events: SpeechEngineEvents;
  private startTime = 0;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private audioStream: MediaStream | null = null;
  private animationFrame: number | null = null;
  private waveformCallback: ((data: Uint8Array) => void) | null = null;
  private worker: Worker | null = null;
  private workerReady = false;
  private nativeEngine: NativeEngine | null = null;
  // VAD state
  private vadEnabled = false;
  private vadThreshold = 0.15;
  private vadSilenceMs = 1500;
  private lastVoiceTime = 0;
  private vadCheckFrame: number | null = null;
  // Auto mode fallback state
  private autoFallbackMode: EngineMode | null = null;

  constructor(events: Partial<SpeechEngineEvents> = {}) {
    this.events = {
      onStatusChange: events.onStatusChange ?? (() => {}),
      onTranscript: events.onTranscript ?? (() => {}),
      onFinalTranscript: events.onFinalTranscript ?? (() => {}),
      onModelProgress: events.onModelProgress ?? (() => {}),
      onTelemetry: events.onTelemetry ?? (() => {}),
      onError: events.onError ?? (() => {}),
    };
  }

  getMode(): EngineMode {
    return this.mode;
  }

  getStatus(): RecognitionStatus {
    return this.status;
  }

  private setStatus(status: RecognitionStatus, detail?: string) {
    this.status = status;
    this.events.onStatusChange(status, detail);
  }

  /**
   * Initialize speech engine for the given mode.
   */
  async initialize(mode: EngineMode, options: {
    language?: string;
    model?: string;
    cloudAdapter?: CloudSpeechAdapter;
    vadEnabled?: boolean;
  } = {}): Promise<void> {
    this.mode = mode;
    this.cloudAdapter = options.cloudAdapter ?? null;
    this.vadEnabled = options.vadEnabled ?? false;

    try {
      if (mode === 'cloud') {
        if (!this.cloudAdapter?.isConfigured) {
          throw new Error('Cloud provider not configured');
        }
        this.setStatus('idle', 'Cloud engine ready');
        return;
      }

      if (mode === 'auto') {
        // Auto mode: try local first, fall back to native on failure
        this.autoFallbackMode = 'native';
        try {
          await this.initLocal(options.model ?? 'Xenova/whisper-tiny.en');
          this.setStatus('idle', 'Auto mode: local engine ready');
          return;
        } catch (localErr) {
          console.warn('Local engine failed in auto mode, falling back to native:', localErr);
          await this.initNative(options.language ?? 'en-US');
          this.setStatus('idle', 'Auto mode: native engine ready (local unavailable)');
          return;
        }
      }

      if (mode === 'native') {
        await this.initNative(options.language ?? 'en-US');
        this.setStatus('idle', 'Native engine ready');
        return;
      }

      // Local mode: Transformers.js Whisper worker
      await this.initLocal(options.model ?? 'Xenova/whisper-tiny.en');
      this.setStatus('idle', 'Local engine ready');
    } catch (error) {
      this.setStatus('error', error instanceof Error ? error.message : 'Init failed');
      throw error;
    }
  }

  /**
   * Start listening for speech.
   */
  async startListening(): Promise<void> {
    if (this.mode === 'cloud') {
      this.setStatus('idle', 'Cloud mode requires audio upload');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.audioStream = stream;
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const source = this.audioContext.createMediaStreamSource(stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);
      this.lastVoiceTime = Date.now();
      this.monitorWaveform();

      this.startTime = Date.now();

      if (this.mode === 'native' && this.nativeEngine) {
        this.nativeEngine.recognition.start();
      } else if (this.mode === 'local' && this.workerReady) {
        this.worker?.postMessage({ type: 'start' });
      }
      this.setStatus('listening');
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      // In auto mode, try fallback before reporting error
      if (this.mode === 'auto' && this.autoFallbackMode) {
        const fallback = this.autoFallbackMode;
        this.autoFallbackMode = null;
        try {
          await this.initialize(fallback, { language: 'en-US', cloudAdapter: this.cloudAdapter ?? undefined });
          return this.startListening();
        } catch (fallbackErr) {
          // Fallback also failed
        }
      }
      this.setStatus('error', `Microphone error: ${err.message}`);
      this.events.onError(err);
    }
  }

  /**
   * Stop listening.
   */
  async stopListening(): Promise<void> {
    if (this.nativeEngine) {
      try { this.nativeEngine.recognition.stop(); } catch { /* ignore */ }
    }
    if (this.worker) {
      this.worker.postMessage({ type: 'stop' });
    }
    this.stopAudioCapture();
    this.setStatus('idle');
  }

  /**
   * Toggle listening state.
   */
  async toggleListening(): Promise<void> {
    if (this.status === 'listening') {
      await this.stopListening();
    } else {
      await this.startListening();
    }
  }

  /**
   * Process text directly (for testing).
   */
  async processText(text: string): Promise<void> {
    this.handleFinalTranscript(text, 1.0);
  }

  /**
   * Recognize audio buffer via cloud adapter.
   */
  async recognizeCloud(audio: AudioBuffer, language: string): Promise<{ text: string; confidence: number }> {
    if (!this.cloudAdapter?.isConfigured) {
      throw new Error('Cloud provider not configured');
    }
    this.setStatus('processing');
    try {
      const result = await this.cloudAdapter.recognize(audio, language);
      this.handleFinalTranscript(result.text, result.confidence);
      return result;
    } catch (error) {
      this.events.onError(error instanceof Error ? error : new Error(String(error)));
      throw error;
    } finally {
      this.setStatus('idle');
    }
  }

  /**
   * Switch engine mode at runtime.
   */
  async switchMode(mode: EngineMode): Promise<void> {
    await this.stopListening();
    await this.initialize(mode, { language: 'en-US', cloudAdapter: this.cloudAdapter ?? undefined });
  }

  setCloudAdapter(adapter: CloudSpeechAdapter | null): void {
    this.cloudAdapter = adapter;
  }

  getAudioContext(): AudioContext | null {
    return this.audioContext;
  }

  setWaveformCallback(callback: (data: Uint8Array) => void): void {
    this.waveformCallback = callback;
  }

  /** Override transcript callbacks at runtime */
  setTranscriptHandlers(handlers: {
    onInterim?: (text: string) => void;
    onFinal?: (text: string, confidence: number) => void;
  }): void {
    if (handlers.onInterim) {
      this.events.onTranscript = (text, isInterim) => {
        if (isInterim) handlers.onInterim!(text);
      };
    }
    if (handlers.onFinal) {
      this.events.onFinalTranscript = (text, confidence) => {
        handlers.onFinal!(text, confidence);
      };
    }
  }

  // --- Local engine (Transformers.js Whisper worker) ---

  private async initLocal(model: string): Promise<void> {
    // Create a worker from inline code that loads Transformers.js
    const workerCode = `
      import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2';
      env.allowLocalModels = false;
      env.useBrowserCache = true;
      let transcriber = null;
      let progressCallback = null;

      self.onmessage = async (e) => {
        const { type, data } = e.data;
        if (type === 'init') {
          progressCallback = (p) => self.postMessage({ type: 'progress', ...p });
          try {
            transcriber = await pipeline('automatic-speech-recognition', data.model, {
              progress_callback: progressCallback,
            });
            self.postMessage({ type: 'ready' });
          } catch (err) {
            self.postMessage({ type: 'error', message: err.message });
          }
        } else if (type === 'start') {
          self.postMessage({ type: 'started' });
        } else if (type === 'audio') {
          if (transcriber) {
            try {
              const output = await transcriber(data.samples, {
                chunk_length_s: 30,
                stride_length_s: 5,
                return_timestamps: false,
              });
              self.postMessage({ type: 'result', text: output.text, isFinal: true });
            } catch (err) {
              self.postMessage({ type: 'error', message: err.message });
            }
          }
        } else if (type === 'stop') {
          self.postMessage({ type: 'stopped' });
        }
      };
    `;
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    this.worker = new Worker(url, { type: 'module' });

    this.worker.onmessage = (e) => {
      const { type, text, progress, status, message } = e.data;
      if (type === 'ready') {
        this.workerReady = true;
      } else if (type === 'progress') {
        this.events.onModelProgress(progress ?? 0, status ?? 'loading');
      } else if (type === 'result' && text) {
        this.handleFinalTranscript(text, 1.0);
      } else if (type === 'error') {
        this.events.onError(new Error(message ?? 'Worker error'));
      }
    };

    this.worker.postMessage({ type: 'init', data: { model } });
    this.setStatus('loading', 'Loading Whisper model...');
  }

  // --- Native engine (Web Speech API) ---

  private async initNative(lang: string): Promise<void> {
    const SpeechRecognition = (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      throw new Error('Web Speech API not supported in this browser. Use Chrome/Edge/Safari, or switch to Local engine.');
    }
    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;

    const boundOnResult = (e: any) => {
      let interim = '';
      let finalText = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const transcript = e.results[i][0].transcript;
        if (e.results[i].isFinal) {
          finalText += transcript;
        } else {
          interim += transcript;
        }
      }
      if (finalText.trim()) {
        this.handleFinalTranscript(finalText.trim(), e.results[0]?.[0]?.confidence ?? 1.0);
      } else if (interim.trim()) {
        this.events.onTranscript(interim.trim(), true);
      }
    };

    const boundOnError = (e: any) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      this.events.onError(new Error(`Speech recognition error: ${e.error}`));
    };

    recognition.onresult = boundOnResult;
    recognition.onerror = boundOnError;
    recognition.onend = () => {
      // Auto-restart for continuous listening
      if (this.status === 'listening') {
        try { recognition.start(); } catch { /* ignore */ }
      }
    };

    this.nativeEngine = { recognition, boundOnResult, boundOnError };
  }

  // --- Audio capture & waveform ---

  private monitorWaveform(): void {
    if (!this.analyser || !this.waveformCallback) return;
    const cb = this.waveformCallback;
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    const loop = () => {
      if (this.analyser) {
        this.analyser.getByteFrequencyData(dataArray);
        cb(dataArray);

        // VAD: compute average volume and auto-stop on silence
        if (this.vadEnabled) {
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length / 255; // normalized 0..1
          const now = Date.now();
          if (avg > this.vadThreshold) {
            this.lastVoiceTime = now;
          } else if (this.status === 'listening' && now - this.lastVoiceTime > this.vadSilenceMs) {
            // Silence detected for configured duration — stop listening
            this.stopListening();
            return;
          }
        }
      }
      this.animationFrame = requestAnimationFrame(loop);
    };
    loop();
  }

  /** Configure VAD parameters at runtime */
  setVAD(enabled: boolean, threshold = 0.15, silenceMs = 1500): void {
    this.vadEnabled = enabled;
    this.vadThreshold = threshold;
    this.vadSilenceMs = silenceMs;
  }

  private stopAudioCapture(): void {
    if (this.animationFrame !== null) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
    if (this.audioStream) {
      this.audioStream.getTracks().forEach((t) => t.stop());
      this.audioStream = null;
    }
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
      this.analyser = null;
    }
  }

  private handleFinalTranscript(text: string, confidence: number): void {
    const trimmed = text.trim();
    if (!trimmed) return;
    const latency = this.startTime ? Date.now() - this.startTime : 0;
    this.startTime = 0;
    this.events.onTranscript(trimmed, false);
    this.events.onFinalTranscript(trimmed, confidence);
    this.events.onTelemetry({
      engine: this.mode,
      latency,
      confidence,
      fallbackActivated: false,
    });
  }

  /**
   * Cleanup resources.
   */
  shutdown(): void {
    this.stopListening();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.workerReady = false;
    }
    if (this.cloudAdapter) {
      this.cloudAdapter.shutdown();
      this.cloudAdapter = null;
    }
  }
}

// Singleton instance
export const speechEngine = new SpeechEngineController();
