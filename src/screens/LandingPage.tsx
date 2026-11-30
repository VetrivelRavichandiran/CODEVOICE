import { useAppStore } from '../store/appStore';

export default function LandingPage() {
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const projects = useAppStore((s) => s.projects);

  const startCoding = () => {
    if (projects.length > 0) {
      setCurrentView('dashboard');
    } else {
      setCurrentView('dashboard');
    }
  };

  return (
    <div className="flex flex-col h-full bg-primary">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 relative overflow-hidden">
        {/* Background gradient glow */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(88,166,255,0.3), transparent 70%)',
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto text-center animate-fade-in">
          {/* Logo / Brand */}
          <div className="mb-6">
            <div
              className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6"
              style={{ background: 'var(--accent-gradient)', boxShadow: '0 8px 32px var(--accent-glow)' }}
            >
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <h1 className="text-5xl font-bold mb-4">
              <span className="gradient-text">CODEVOICE</span>
            </h1>
            <p className="text-xl text-secondary max-w-2xl mx-auto leading-relaxed">
              An intelligent voice-native coding environment that transforms natural spoken
              instructions into structured, editable, and executable code.
            </p>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {['Voice-First', 'AI-Assisted', 'Offline Capable', 'Multi-Language', 'Privacy-First'].map((f) => (
              <span key={f} className="badge badge-info">{f}</span>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button className="btn btn-primary btn-lg" onClick={startCoding}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Start Coding
            </button>
            <button
              className="btn btn-lg"
              onClick={() => setCurrentView('settings')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              Configure
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-secondary px-6 py-4 flex justify-between items-center text-xs text-tertiary">
        <span>CODEVOICE v1.0.0</span>
        <span>Built with React, Monaco Editor & JSVoice</span>
      </div>
    </div>
  );
}
