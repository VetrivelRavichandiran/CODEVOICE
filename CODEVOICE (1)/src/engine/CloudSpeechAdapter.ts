/**
 * Cloud Speech Recognition Adapter
 * 
 * Abstract interface for cloud-based speech recognition providers.
 * Implementations route audio to secure backend endpoints.
 * Never exposes API keys in browser code — calls go through a proxy.
 */

import type { CloudSpeechAdapter } from './SpeechEngine';

export interface CloudProviderConfig {
  provider: 'google' | 'aws' | 'azure' | 'deepgram' | 'assemblyai';
  endpoint: string; // Backend proxy URL
  language: string;
  streaming?: boolean;
}

/**
 * Generic cloud adapter that POSTs audio to a backend proxy.
 * The backend holds the actual provider credentials.
 */
export class CloudSpeechAdapterImpl implements CloudSpeechAdapter {
  readonly name: string;
  private config: CloudProviderConfig;
  private backendUrl: string;

  constructor(config: CloudProviderConfig) {
    this.config = config;
    this.name = config.provider;
    this.backendUrl = config.endpoint;
  }

  get isConfigured(): boolean {
    return !!this.backendUrl && this.backendUrl.startsWith('http');
  }

  /**
   * Recognize an AudioBuffer via the cloud provider backend.
   * Audio is encoded to WAV/OGG and sent to the proxy endpoint.
   */
  async recognize(audio: AudioBuffer, language: string): Promise<{ text: string; confidence: number }> {
    if (!this.isConfigured) {
      throw new Error('Cloud provider not configured');
    }

    // Encode audio to WAV blob
    const wavBlob = await this.audioBufferToWav(audio);
    const formData = new FormData();
    formData.append('audio', wavBlob, 'audio.wav');
    formData.append('language', language || this.config.language);
    formData.append('provider', this.config.provider);

    const response = await fetch(this.backendUrl, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Cloud recognition failed: ${response.status} ${errorText}`);
    }

    const result = await response.json();
    return {
      text: result.transcript ?? result.text ?? '',
      confidence: result.confidence ?? 1.0,
    };
  }

  shutdown(): void {
    // No persistent resources to clean up
  }

  /**
   * Convert AudioBuffer to WAV format for upload.
   */
  private async audioBufferToWav(buffer: AudioBuffer): Promise<Blob> {
    const numChannels = 1;
    const sampleRate = 16000;
    const format = 1; // PCM
    const bitDepth = 16;

    // Downsample if needed
    let channelData: Float32Array;
    if (buffer.numberOfChannels > 1) {
      const left = buffer.getChannelData(0);
      const right = buffer.getChannelData(1);
      channelData = new Float32Array(left.length);
      for (let i = 0; i < left.length; i++) {
        channelData[i] = (left[i] + right[i]) / 2;
      }
    } else {
      channelData = buffer.getChannelData(0);
    }

    // Resample to 16kHz
    const resampled = this.resample(channelData, buffer.sampleRate, sampleRate);

    const bytesPerSample = bitDepth / 8;
    const blockAlign = numChannels * bytesPerSample;
    const dataLength = resampled.length * bytesPerSample;
    const bufferLength = 44 + dataLength;

    const arrayBuffer = new ArrayBuffer(bufferLength);
    const view = new DataView(arrayBuffer);

    // RIFF header
    this.writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    this.writeString(view, 8, 'WAVE');
    // fmt subchunk
    this.writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, format, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    // data subchunk
    this.writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    // Write PCM samples
    let offset = 44;
    for (let i = 0; i < resampled.length; i++) {
      const s = Math.max(-1, Math.min(1, resampled[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }

    return new Blob([arrayBuffer], { type: 'audio/wav' });
  }

  private resample(data: Float32Array, fromRate: number, toRate: number): Float32Array {
    const ratio = fromRate / toRate;
    const newLength = Math.floor(data.length / ratio);
    const result = new Float32Array(newLength);
    for (let i = 0; i < newLength; i++) {
      const idx = i * ratio;
      const left = Math.floor(idx);
      const right = Math.min(left + 1, data.length - 1);
      const frac = idx - left;
      result[i] = data[left] * (1 - frac) + data[right] * frac;
    }
    return result;
  }

  private writeString(view: DataView, offset: number, str: string): void {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }
}

/**
 * Create a cloud adapter from configuration.
 * Returns null if not properly configured.
 */
export function createCloudAdapter(config: CloudProviderConfig): CloudSpeechAdapter | null {
  const adapter = new CloudSpeechAdapterImpl(config);
  return adapter.isConfigured ? adapter : null;
}
