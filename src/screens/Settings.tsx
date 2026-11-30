import { useState } from 'react';
import { useAppStore } from '../store/appStore';
import type { EngineMode, AIProvider } from '../types';

export default function Settings() {
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const speechConfig = useAppStore((s) => s.speechConfig);
  const updateSpeechConfig = useAppStore((s) => s.updateSpeechConfig);
  const setEngineMode = useAppStore((s) => s.setEngineMode);
  const aiConfig = useAppStore((s) => s.aiConfig);
  const updateAIConfig = useAppStore((s) => s.updateAIConfig);
  const setAIProvider = useAppStore((s) => s.setAIProvider);
  const persistToStorage = useAppStore((s) => s.persistToStorage);

  const [localModel, setLocalModel] = useState(speechConfig.model);
  const [cloudEndpoint, setCloudEndpoint] = useState(speechConfig.cloudEndpoint ?? '');
  const [cloudProvider, setCloudProvider] = useState(speechConfig.cloudProvider ?? '');
  const [aiApiKey, setAiApiKey] = useState(aiConfig.apiKey);
  const [aiModel, setAiModel] = useState(aiConfig.model);
  const [saved, setSaved] = useState(false);

  const handleSaveSpeech = () => {
    updateSpeechConfig({
      model: localModel,
      cloudEndpoint: cloudEndpoint || null,
      cloudProvider: cloudProvider || null,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSaveAI = () => {
    updateAIConfig({ apiKey: aiApiKey, model: aiModel });
    persistToStorage();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const engineModes: { value: EngineMode; label: string; desc: string }[] = [
    { value: 'local', label: 'Local (Whisper)', desc: 'On-device, private, works offline after model download' },
    { value: 'native', label: 'Native (Web Speech)', desc: 'Browser built-in, no model download, Chrome/Edge/Safari' },
    { value: 'auto', label: 'Auto (Local → Native)', desc: 'Try local first, fall back to native if unavailable' },
  ];

  const aiProviders: { value: AIProvider; label: string; desc: string }[] = [
    { value: 'none', label: 'None', desc: 'Code generation disabled — raw transcription only' },
    { value: 'openai', label: 'OpenAI', desc: 'GPT-4o, GPT-4, GPT-3.5 Turbo' },
    { value: 'gemini', label: 'Google Gemini', desc: 'Gemini 1.5 Pro, Gemini Flash' },
    { value: 'anthropic', label: 'Anthropic', desc: 'Claude 3.5 Sonnet, Claude 3 Opus' },
  ];

  return (
    <div className="flex flex-col h-full bg-primary overflow-auto">
      {/* Header */}
      <header className="border-b border-secondary px-6 py-4 flex items-center justify-between bg-secondary/50">
        <div className="flex items-center gap-3">
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('dashboard')}>
            ← Back
          </button>
          <h1 className="text-lg font-semibold">Settings</h1>
        </div>
        {saved && <span className="text-sm text-success animate-fade-in">✓ Settings saved</span>}
      </header>

      <div className="flex-1 p-6 max-w-4xl mx-auto w-full space-y-8">
        {/* Speech Engine Settings */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-tertiary flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold">Speech Engine</h2>
          </div>

          <div className="card space-y-6">
            {/* Engine Mode */}
            <div>
              <label className="label">Recognition Engine</label>
              <div className="space-y-2">
                {engineModes.map((m) => (
                  <label
                    key={m.value}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      speechConfig.engineMode === m.value
                        ? 'border-accent-primary bg-accent-glow'
                        : 'border-border-primary hover:border-tertiary'
                    }`}
                  >
                    <input
                      type="radio"
                      name="engineMode"
                      checked={speechConfig.engineMode === m.value}
                      onChange={() => setEngineMode(m.value)}
                      className="mt-0.5"
                    />
                    <div>
                      <p className="text-sm font-medium">{m.label}</p>
                      <p className="text-xs text-tertiary">{m.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Language */}
            <div>
              <label className="label">Language</label>
              <select
                className="select"
                value={speechConfig.language}
                onChange={(e) => updateSpeechConfig({ language: e.target.value })}
              >
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
                <option value="es-ES">Spanish</option>
                <option value="fr-FR">French</option>
                <option value="de-DE">German</option>
                <option value="ja-JP">Japanese</option>
                <option value="zh-CN">Chinese (Mandarin)</option>
                <option value="hi-IN">Hindi</option>
                <option value="pt-BR">Portuguese (Brazil)</option>
              </select>
            </div>

            {/* Local Model */}
            <div>
              <label className="label">Local Model (Whisper)</label>
              <select
                className="select"
                value={localModel}
                onChange={(e) => setLocalModel(e.target.value)}
              >
                <option value="Xenova/whisper-tiny.en">Whisper Tiny (English, ~30MB)</option>
                <option value="Xenova/whisper-base">Whisper Base (multilingual, ~140MB)</option>
                <option value="Xenova/whisper-small">Whisper Small (multilingual, ~460MB)</option>
              </select>
              <p className="text-xs text-tertiary mt-1">
                First use downloads the model (~30–460MB). Subsequent uses are cached and offline-capable.
              </p>
            </div>

            {/* Continuous */}
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={speechConfig.continuous}
                onChange={(e) => updateSpeechConfig({ continuous: e.target.checked })}
              />
              <span className="text-sm">Continuous listening (auto-restart after each phrase)</span>
            </label>

            {/* VAD */}
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={speechConfig.vadEnabled}
                onChange={(e) => updateSpeechConfig({ vadEnabled: e.target.checked })}
              />
              <span className="text-sm">Voice Activity Detection (auto-stop on silence)</span>
            </label>

            <div className="pt-2">
              <button className="btn btn-primary" onClick={handleSaveSpeech}>Save Speech Settings</button>
            </div>
          </div>
        </section>

        {/* Cloud Provider Settings */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-tertiary flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold">Cloud Speech (Optional)</h2>
          </div>

          <div className="card space-y-4">
            <p className="text-sm text-secondary">
              Configure a backend proxy endpoint for cloud speech recognition. The backend holds provider credentials — never enter API keys in the browser.
            </p>
            <div>
              <label className="label">Cloud Provider</label>
              <select
                className="select"
                value={cloudProvider}
                onChange={(e) => setCloudProvider(e.target.value)}
              >
                <option value="">— None —</option>
                <option value="google">Google Cloud Speech</option>
                <option value="aws">AWS Transcribe</option>
                <option value="azure">Azure Speech</option>
                <option value="deepgram">Deepgram</option>
                <option value="assemblyai">AssemblyAI</option>
              </select>
            </div>
            <div>
              <label className="label">Backend Proxy Endpoint</label>
              <input
                className="input"
                placeholder="https://your-backend.example.com/api/speech"
                value={cloudEndpoint}
                onChange={(e) => setCloudEndpoint(e.target.value)}
              />
            </div>
            <div className="pt-2">
              <button className="btn btn-primary" onClick={handleSaveSpeech}>Save Cloud Settings</button>
            </div>
          </div>
        </section>

        {/* AI Provider Settings */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-tertiary flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--error)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold">AI Coding Copilot</h2>
          </div>

          <div className="card space-y-4">
            <div>
              <label className="label">AI Provider</label>
              <div className="space-y-2">
                {aiProviders.map((p) => (
                  <label
                    key={p.value}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      aiConfig.provider === p.value
                        ? 'border-accent-primary bg-accent-glow'
                        : 'border-border-primary hover:border-tertiary'
                    }`}
                  >
                    <input
                      type="radio"
                      name="aiProvider"
                      checked={aiConfig.provider === p.value}
                      onChange={() => setAIProvider(p.value)}
                      className="mt-0.5"
                    />
                    <div>
                      <p className="text-sm font-medium">{p.label}</p>
                      <p className="text-xs text-tertiary">{p.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {aiConfig.provider !== 'none' && (
              <>
                <div>
                  <label className="label">API Key (via backend proxy)</label>
                  <input
                    type="password"
                    className="input"
                    placeholder="Enter your API key"
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                  />
                  <p className="text-xs text-tertiary mt-1">
                    In production, route requests through a secure backend. Never expose keys in client code.
                  </p>
                </div>
                <div>
                  <label className="label">Model</label>
                  <input
                    className="input"
                    value={aiModel}
                    onChange={(e) => setAiModel(e.target.value)}
                    placeholder="gpt-4o, claude-3-5-sonnet, gemini-1.5-pro"
                  />
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aiConfig.streaming}
                    onChange={(e) => updateAIConfig({ streaming: e.target.checked })}
                  />
                  <span className="text-sm">Stream responses</span>
                </label>
              </>
            )}

            <div className="pt-2">
              <button className="btn btn-primary" onClick={handleSaveAI}>Save AI Settings</button>
            </div>
          </div>
        </section>

        {/* About */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-tertiary flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold">About</h2>
          </div>
          <div className="card text-sm text-secondary space-y-2">
            <p><strong>CODEVOICE</strong> v1.0.0</p>
            <p>An intelligent voice-native coding environment.</p>
            <p className="text-tertiary text-xs mt-4">
              Speech engine: JSVoice (MIT) with Transformers.js Whisper.<br />
              Editor: Monaco Editor.<br />
              Built with React 19 + TypeScript + Vite.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
