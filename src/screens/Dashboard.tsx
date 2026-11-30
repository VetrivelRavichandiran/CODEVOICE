import { useAppStore } from '../store/appStore';
import type { ProgrammingLanguage } from '../types';

export default function Dashboard() {
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const projects = useAppStore((s) => s.projects);
  const stats = useAppStore((s) => s.stats);
  const setActiveProject = useAppStore((s) => s.setActiveProject);
  const createProject = useAppStore((s) => s.createProject);
  const deleteProject = useAppStore((s) => s.deleteProject);
  const transcriptionHistory = useAppStore((s) => s.transcriptionHistory);

  const handleNewProject = () => {
    const name = prompt('Project name:');
    if (name?.trim()) {
      createProject(name.trim());
    }
  };

  const openProject = (id: string) => {
    setActiveProject(id);
    setCurrentView('workspace');
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Delete this project? This cannot be undone.')) {
      deleteProject(id);
    }
  };

  const totalFiles = projects.reduce((sum, p) => sum + p.files.length, 0);
  const recentTranscripts = transcriptionHistory.slice(0, 5);

  const langColors: Record<ProgrammingLanguage, string> = {
    javascript: '#f7df1e',
    typescript: '#3178c6',
    python: '#3776ab',
    java: '#b07219',
    c: '#555555',
    cpp: '#f34b7d',
    html: '#e34c26',
    css: '#563d7c',
    sql: '#e38c00',
    plaintext: '#8b949e',
  };

  return (
    <div className="flex flex-col h-full bg-primary overflow-auto">
      {/* Header */}
      <header className="border-b border-secondary px-6 py-4 flex items-center justify-between bg-secondary/50">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--accent-gradient)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold">CODEVOICE</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('landing')}>
            Home
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('settings')}>
            Settings
          </button>
        </div>
      </header>

      <div className="flex-1 p-6 overflow-auto">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Projects"
            value={projects.length}
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
            }
          />
          <StatCard
            label="Total Files"
            value={totalFiles}
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                <polyline points="13 2 13 9 20 9" />
              </svg>
            }
          />
          <StatCard
            label="Voice Commands"
            value={stats.totalVoiceCommands}
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            }
          />
          <StatCard
            label="Words Transcribed"
            value={stats.totalWordsTranscribed}
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--error)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            }
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Projects Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Projects</h2>
              <button className="btn btn-primary btn-sm" onClick={handleNewProject}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                New Project
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="card flex flex-col items-center justify-center py-16 text-center">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-4">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                </svg>
                <p className="text-secondary mb-4">No projects yet. Create one to get started.</p>
                <button className="btn btn-primary" onClick={handleNewProject}>Create Your First Project</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className="card card-hover cursor-pointer relative group"
                    onClick={() => openProject(p.id)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                        </svg>
                        <h3 className="font-medium truncate">{p.name}</h3>
                      </div>
                      <button
                        className="btn-ghost btn-sm p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => handleDelete(e, p.id)}
                        title="Delete project"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--error)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-xs text-tertiary mb-3">
                      {p.files.length} file{p.files.length !== 1 ? 's' : ''} · Updated {timeAgo(p.updatedAt)}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {p.files.slice(0, 4).map((f) => (
                        <span
                          key={f.id}
                          className="text-xs px-1.5 py-0.5 rounded font-mono"
                          style={{ background: `${langColors[f.language]}20`, color: langColors[f.language] }}
                        >
                          {f.name}
                        </span>
                      ))}
                      {p.files.length > 4 && (
                        <span className="text-xs text-tertiary px-1.5 py-0.5">+{p.files.length - 4} more</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Recent Transcriptions</h2>
            <div className="card">
              {recentTranscripts.length === 0 ? (
                <p className="text-secondary text-sm text-center py-8">
                  No transcriptions yet. Start speaking to see your history.
                </p>
              ) : (
                <div className="space-y-3">
                  {recentTranscripts.map((t) => (
                    <div key={t.id} className="border-b border-secondary last:border-0 pb-2 last:pb-0">
                      <p className="text-sm text-primary mb-1 line-clamp-2">{t.text}</p>
                      <div className="flex items-center gap-2 text-xs text-tertiary">
                        <span className="badge badge-info">{t.engine}</span>
                        <span>{timeAgo(t.timestamp)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Engine Status */}
            <h2 className="text-lg font-semibold mt-6 mb-4">Engine Status</h2>
            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-secondary">Active Engine</span>
                <span className="badge badge-success">Local Whisper</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-secondary">AI Provider</span>
                <span className={`badge ${stats.aiProvider === 'none' ? 'badge-warning' : 'badge-success'}`}>
                  {stats.aiProvider === 'none' ? 'Not Configured' : stats.aiProvider}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="card card-hover">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-tertiary flex items-center justify-center">{icon}</div>
        <div>
          <p className="text-2xl font-bold">{value.toLocaleString()}</p>
          <p className="text-xs text-tertiary">{label}</p>
        </div>
      </div>
    </div>
  );
}

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}
