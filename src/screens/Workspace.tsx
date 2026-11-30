import { useState, useCallback, useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { useAppStore } from '../store/appStore';
import { speechEngine } from '../engine/SpeechEngine';
import { parseVoiceCommand, buildCodePrompt, extractCodeFromResponse } from '../engine/VoiceToCode';
import { createAICopilot } from '../engine/AICopilot';
import type { ProgrammingLanguage } from '../types';

// Backend URL: use env var if set, else default to localhost proxy
const BACKEND_URL = (import.meta as any).env?.VITE_BACKEND_URL || 'http://localhost:8787';

const LANGUAGE_MAP: Record<ProgrammingLanguage, string> = {
  javascript: 'javascript',
  typescript: 'typescript',
  python: 'python',
  java: 'java',
  c: 'c',
  cpp: 'cpp',
  html: 'html',
  css: 'css',
  sql: 'sql',
  plaintext: 'plaintext',
};

const FILE_EXTENSIONS: Record<ProgrammingLanguage, string> = {
  javascript: 'js',
  typescript: 'ts',
  python: 'py',
  java: 'java',
  c: 'c',
  cpp: 'cpp',
  html: 'html',
  css: 'css',
  sql: 'sql',
  plaintext: 'txt',
};

export default function Workspace() {
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const projects = useAppStore((s) => s.projects);
  const activeProjectId = useAppStore((s) => s.activeProjectId);
  const activeFileId = useAppStore((s) => s.activeFileId);
  const createFile = useAppStore((s) => s.createFile);
  const setActiveFile = useAppStore((s) => s.setActiveFile);
  const updateFileContent = useAppStore((s) => s.updateFileContent);
  const deleteFile = useAppStore((s) => s.deleteFile);
  const addTranscript = useAppStore((s) => s.addTranscript);
  const addVoiceCommand = useAppStore((s) => s.addVoiceCommand);
  const addChatMessage = useAppStore((s) => s.addChatMessage);
  const setAiStreaming = useAppStore((s) => s.setAiStreaming);
  const isAiStreaming = useAppStore((s) => s.isAiStreaming);
  const setExecutionResult = useAppStore((s) => s.setExecutionResult);
  const setExecuting = useAppStore((s) => s.setExecuting);
  const isExecuting = useAppStore((s) => s.isExecuting);
  const showConfirm = useAppStore((s) => s.showConfirm);
  const recognitionStatus = useAppStore((s) => s.recognitionStatus);
  const interimTranscript = useAppStore((s) => s.interimTranscript);
  const currentTranscript = useAppStore((s) => s.currentTranscript);
  const engineMode = useAppStore((s) => s.engineMode);
  const aiProvider = useAppStore((s) => s.aiProvider);
  const aiConfig = useAppStore((s) => s.aiConfig);
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const renameFile = useAppStore((s) => s.renameFile);
  const exportProject = useAppStore((s) => s.exportProject);
  const importProject = useAppStore((s) => s.importProject);

  const activeProject = projects.find((p) => p.id === activeProjectId);
  const activeFile = activeProject?.files.find((f) => f.id === activeFileId) ?? null;

  const [showVoiceStudio, setShowVoiceStudio] = useState(true);
  const [showCopilot, setShowCopilot] = useState(true);
  const [showTerminal, setShowTerminal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [showNewFileInput, setShowNewFileInput] = useState(false);
  const [copilotInput, setCopilotInput] = useState('');
  const [renamingFileId, setRenamingFileId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Wire up speech engine callbacks
  useEffect(() => {
    speechEngine.setWaveformCallback(() => {});
    return () => {
      speechEngine.stopListening();
    };
  }, []);

  // Handle file rename submit
  const handleRenameSubmit = () => {
    if (renamingFileId && renameValue.trim()) {
      renameFile(renamingFileId, renameValue.trim());
    }
    setRenamingFileId(null);
    setRenameValue('');
  };

  // Export current project as JSON
  const handleExportProject = () => {
    if (!activeProject) return;
    const data = exportProject(activeProject.id);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.name.replace(/[^a-z0-9]/gi, '_')}.codesvoice.json`;
    a.click();
    URL.revokeObjectURL(url);
    addChatMessage({ role: 'assistant', content: `Project "${activeProject.name}" exported.` });
  };

  // Import project from JSON file
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        const imported = importProject(data);
        addChatMessage({ role: 'assistant', content: `Project "${imported?.name ?? 'Imported'}" imported.` });
      } catch {
        addChatMessage({ role: 'assistant', content: 'Failed to import: invalid file format.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Export current file
  const handleExportFile = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    a.click();
    URL.revokeObjectURL(url);
    addChatMessage({ role: 'assistant', content: `File "${activeFile.name}" exported.` });
  };

  // Auto-scroll transcript
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [interimTranscript, currentTranscript]);

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (activeFileId && value !== undefined) {
        updateFileContent(activeFileId, value);
      }
    },
    [activeFileId, updateFileContent]
  );

  const handleCreateFile = () => {
    if (!newFileName.trim() || !activeProjectId) return;
    const ext = newFileName.includes('.') ? '' : `.${FILE_EXTENSIONS.python}`;
    const name = newFileName.trim() + ext;
    const lang = detectLanguageFromName(name);
    createFile(name, lang, '');
    setNewFileName('');
    setShowNewFileInput(false);
  };

  const handleDeleteFile = (id: string, name: string) => {
    showConfirm(`Delete file "${name}"?`, () => deleteFile(id));
  };

  const handleVoiceTranscript = (text: string, isFinal: boolean) => {
    if (!isFinal) return;
    const command = parseVoiceCommand(text);
    addVoiceCommand(command);

    // Handle system commands
    if (command.intent === 'command') {
      handleSystemCommand(command.phrase);
      return;
    }

    // Generate code via AI if configured
    if (aiProvider !== 'none') {
      generateCodeFromCommand(command);
    } else {
      // Insert raw transcript as comment if no AI
      if (activeFileId && activeFile) {
        const insertion = `// Voice: ${text}\n`;
        updateFileContent(activeFileId, activeFile.content + insertion);
      }
    }
  };

  const handleSystemCommand = (phrase: string) => {
    const lower = phrase.toLowerCase();
    if (lower.includes('save file') || lower.includes('save')) {
      useAppStore.getState().persistToStorage();
      addChatMessage({ role: 'assistant', content: 'File saved.' });
    } else if (lower.includes('new file')) {
      setShowNewFileInput(true);
    } else if (lower.includes('undo')) {
      // Use Monaco's built-in undo action instead of deprecated execCommand
      editorRef.current?.trigger('voice', 'undo', null);
    } else if (lower.includes('redo')) {
      editorRef.current?.trigger('voice', 'redo', null);
    } else if (lower.includes('run') || lower.includes('execute')) {
      runCode();
    } else if (lower.includes('format')) {
      editorRef.current?.trigger('voice', 'editor.action.formatDocument', null);
    }
  };

  const generateCodeFromCommand = async (command: ReturnType<typeof parseVoiceCommand>) => {
    setAiStreaming(true);
    try {
      const copilot = createAICopilot({
        provider: aiProvider,
        backendUrl: BACKEND_URL, // Proxy endpoint
        model: aiConfig.model,
        temperature: aiConfig.temperature,
        streaming: aiConfig.streaming,
      });

      const prompt = buildCodePrompt(command, activeFile?.content);
      addChatMessage({ role: 'user', content: command.phrase });

      let fullResponse = '';
      for await (const _chunk of copilot.streamComplete({
        prompt,
        context: activeFile?.content,
        language: command.language ?? undefined,
        onStream: (c) => {
          fullResponse += c;
        },
      })) {
        // Streaming handled via onStream callback
        void _chunk;
      }

      // Extract code and apply
      const { code } = extractCodeFromResponse(fullResponse);
      if (code && activeFileId && activeFile) {
        if (command.intent === 'generate' && !activeFile.content.trim()) {
          updateFileContent(activeFileId, code);
        } else {
          updateFileContent(activeFileId, activeFile.content + '\n\n' + code);
        }
        addChatMessage({ role: 'assistant', content: `Generated ${code.length} chars of ${command.language} code.` });
      } else {
        addChatMessage({ role: 'assistant', content: fullResponse || 'No code generated.' });
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'AI request failed';
      addChatMessage({ role: 'assistant', content: `Error: ${msg}. Configure an AI provider in Settings for code generation.` });
    } finally {
      setAiStreaming(false);
    }
  };

  const runCode = async () => {
    if (!activeFile) return;
    setExecuting(true);
    setShowTerminal(true);
    try {
      const result = await executeInSandbox(activeFile.content, activeFile.language);
      setExecutionResult(result);
    } catch (error) {
      setExecutionResult({
        success: false,
        output: '',
        error: error instanceof Error ? error.message : 'Execution failed',
        language: activeFile.language,
        durationMs: 0,
      });
    } finally {
      setExecuting(false);
    }
  };

  const handleCopilotSubmit = async () => {
    if (!copilotInput.trim() || aiProvider === 'none') return;
    const prompt = copilotInput;
    setCopilotInput('');
    setAiStreaming(true);
    addChatMessage({ role: 'user', content: prompt });

    try {
      const copilot = createAICopilot({
        provider: aiProvider,
        backendUrl: BACKEND_URL,
        model: aiConfig.model,
        temperature: aiConfig.temperature,
        streaming: aiConfig.streaming,
      });

      let full = '';
      for await (const _chunk of copilot.streamComplete({
        prompt,
        context: activeFile?.content,
        language: activeFile?.language ?? undefined,
        onStream: (c) => {
          full += c;
        },
      })) {
        void _chunk;
      }
      addChatMessage({ role: 'assistant', content: full || '(empty response)' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'AI request failed';
      addChatMessage({ role: 'assistant', content: `Error: ${msg}` });
    } finally {
      setAiStreaming(false);
    }
  };

  const toggleListening = async () => {
    if (recognitionStatus === 'listening') {
      await speechEngine.stopListening();
    } else {
      try {
        await speechEngine.initialize(engineMode, { language: 'en-US' });
        speechEngine.setTranscriptHandlers({
          onInterim: (text) => {
            useAppStore.getState().setInterimTranscript(text);
          },
          onFinal: (text, confidence) => {
            addTranscript(text, engineMode, 'en', confidence);
            handleVoiceTranscript(text, true);
          },
        });
        await speechEngine.startListening();
      } catch (error) {
        addChatMessage({ role: 'assistant', content: `Mic error: ${error instanceof Error ? error.message : 'unknown'}. Use Chrome for best support.` });
      }
    }
  };

  return (
    <div className="flex h-full bg-primary">
      {/* File Explorer Sidebar */}
      {sidebarOpen && (
        <aside className="w-56 bg-secondary border-r border-secondary flex flex-col animate-slide-in">
          <div className="p-3 border-b border-secondary flex items-center justify-between">
            <span className="text-xs font-semibold text-tertiary uppercase tracking-wider">Explorer</span>
            <button className="btn-ghost btn-sm p-1" onClick={toggleSidebar} title="Collapse">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="11 17 6 12 11 7" />
                <polyline points="18 17 13 12 18 7" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-auto p-2">
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-xs font-medium text-secondary">{activeProject?.name}</span>
              <button className="btn-ghost p-1" onClick={() => setShowNewFileInput(true)} title="New file">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
            </div>
            {showNewFileInput && (
              <div className="mb-2">
                <input
                  className="input text-sm"
                  placeholder="filename.ext"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateFile()}
                  autoFocus
                />
              </div>
            )}
            <div className="space-y-0.5">
              {activeProject?.files.map((f) => (
                <div
                  key={f.id}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer text-sm group ${
                    f.id === activeFileId ? 'bg-tertiary text-primary' : 'text-secondary hover:bg-tertiary/50'
                  }`}
                  onClick={() => {
                    if (renamingFileId === f.id) return;
                    setActiveFile(f.id);
                  }}
                >
                  <FileIcon lang={f.language} />
                  {renamingFileId === f.id ? (
                    <input
                      className="flex-1 bg-primary text-primary text-xs px-1 rounded font-mono outline-none"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRenameSubmit();
                        if (e.key === 'Escape') { setRenamingFileId(null); setRenameValue(''); }
                      }}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className="flex-1 truncate font-mono text-xs">{f.name}</span>
                  )}
                  {f.isDirty && <span className="w-1.5 h-1.5 rounded-full bg-accent-primary" />}
                  <button
                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-elevated rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (renamingFileId === f.id) { handleRenameSubmit(); }
                      else { setRenamingFileId(f.id); setRenameValue(f.name); }
                    }}
                    title={renamingFileId === f.id ? 'Save rename' : 'Rename'}
                  >
                    {renamingFileId === f.id ? (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    )}
                  </button>
                  <button
                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-elevated rounded"
                    onClick={(e) => { e.stopPropagation(); handleDeleteFile(f.id, f.name); }}
                    title="Delete"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--error)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ))}
              {(!activeProject?.files || activeProject.files.length === 0) && (
                <p className="text-xs text-tertiary px-2 py-4 text-center">No files yet</p>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Toolbar */}
        <header className="h-11 bg-secondary border-b border-secondary flex items-center justify-between px-3">
          <div className="flex items-center gap-2">
            {!sidebarOpen && (
              <button className="btn-ghost p-1.5" onClick={toggleSidebar} title="Expand explorer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            )}
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-error" />
              <div className="w-2.5 h-2.5 rounded-full bg-warning" />
              <div className="w-2.5 h-2.5 rounded-full bg-success" />
            </div>
            {activeFile && (
              <span className="ml-3 text-sm text-secondary font-mono">{activeFile.name}</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <ToolbarBtn active={showVoiceStudio} onClick={() => setShowVoiceStudio(!showVoiceStudio)} title="Voice Studio">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            </ToolbarBtn>
            <ToolbarBtn active={showCopilot} onClick={() => setShowCopilot(!showCopilot)} title="AI Copilot">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z" />
              </svg>
            </ToolbarBtn>
            <ToolbarBtn active={showTerminal} onClick={() => setShowTerminal(!showTerminal)} title="Terminal">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="4 17 10 11 4 5" /><line x1="12" y1="19" x2="20" y2="19" />
              </svg>
            </ToolbarBtn>
            <div className="w-px h-5 bg-border-primary mx-1" />
            <button className="btn btn-ghost btn-sm" onClick={handleExportFile} disabled={!activeFile} title="Export current file">
              ⬇ File
            </button>
            <button className="btn btn-ghost btn-sm" onClick={handleExportProject} disabled={!activeProject} title="Export project">
              ⬇ Project
            </button>
            <button className="btn btn-ghost btn-sm" onClick={handleImportClick} title="Import project">
              ⬆ Import
            </button>
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportFile} className="hidden" />
            <button className="btn btn-sm" onClick={runCode} disabled={isExecuting || !activeFile}>
              {isExecuting ? <span className="animate-spin">⟳</span> : <span>▶</span>}
              Run
            </button>
            <button className="btn btn-sm btn-primary" onClick={() => setCurrentView('dashboard')}>
              Dashboard
            </button>
          </div>
        </header>

        {/* Editor + Panels */}
        <div className="flex-1 flex min-h-0">
          {/* Code Editor */}
          <div className="flex-1 min-w-0">
            {activeFile ? (
              <Editor
                height="100%"
                language={LANGUAGE_MAP[activeFile.language]}
                value={activeFile.content}
                onChange={handleEditorChange}
                onMount={(editor) => { editorRef.current = editor; }}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: 'on',
                  padding: { top: 12 },
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-tertiary">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-30">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
                <p className="text-sm mb-2">No file open</p>
                <p className="text-xs">Create a file or select one from the explorer</p>
              </div>
            )}
          </div>

          {/* Voice Studio Panel */}
          {showVoiceStudio && (
            <VoiceStudio
              recognitionStatus={recognitionStatus}
              interimTranscript={interimTranscript}
              currentTranscript={currentTranscript}
              engineMode={engineMode}
              onToggleListening={toggleListening}
              transcriptEndRef={transcriptEndRef}
              onQuickCommand={(cmd) => {
                const phrase = cmd.toLowerCase().includes('code') ? cmd : `${cmd} in ${activeFile?.language ?? 'javascript'}`;
                const command = parseVoiceCommand(phrase);
                addVoiceCommand(command);
                if (aiProvider !== 'none') {
                  generateCodeFromCommand(command);
                }
              }}
            />
          )}

          {/* AI Copilot Panel */}
          {showCopilot && (
            <CopilotPanel
              aiProvider={aiProvider}
              streaming={isAiStreaming}
              input={copilotInput}
              onInputChange={setCopilotInput}
              onSubmit={handleCopilotSubmit}
              messages={useAppStore.getState().aiChatHistory}
            />
          )}
        </div>

        {/* Terminal / Execution Output */}
        {showTerminal && (
          <TerminalPanel />
        )}
      </div>
    </div>
  );
}

// --- Sub-components ---

function ToolbarBtn({ active, onClick, title, children }: { active: boolean; onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button
      className={`p-1.5 rounded transition-colors ${active ? 'bg-tertiary text-accent-primary' : 'text-secondary hover:bg-tertiary/50'}`}
      onClick={onClick}
      title={title}
    >
      {children}
    </button>
  );
}

function FileIcon({ lang }: { lang: ProgrammingLanguage }) {
  const colors: Record<ProgrammingLanguage, string> = {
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
  return <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: colors[lang] }} />;
}

function VoiceStudio({
  recognitionStatus,
  interimTranscript,
  currentTranscript,
  engineMode,
  onToggleListening,
  transcriptEndRef,
  onQuickCommand,
}: {
  recognitionStatus: string;
  interimTranscript: string;
  currentTranscript: string;
  engineMode: string;
  onToggleListening: () => void;
  transcriptEndRef: React.RefObject<HTMLDivElement | null>;
  onQuickCommand: (cmd: string) => void;
}) {
  const isListening = recognitionStatus === 'listening';
  const isProcessing = recognitionStatus === 'processing' || recognitionStatus === 'loading';

  return (
    <div className="w-72 bg-secondary border-l border-secondary flex flex-col animate-slide-in">
      <div className="p-3 border-b border-secondary">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" />
          </svg>
          Voice Studio
        </h3>
      </div>

      {/* Mic Button */}
      <div className="p-4 flex flex-col items-center">
        <button
          onClick={onToggleListening}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
            isListening
              ? 'bg-mic-active shadow-lg shadow-red-500/30 animate-pulse'
              : 'bg-tertiary hover:bg-elevated'
          }`}
          title={isListening ? 'Stop listening' : 'Start listening'}
        >
          {isProcessing ? (
            <span className="animate-spin text-white text-xl">⟳</span>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          )}
        </button>
        <p className="text-xs text-tertiary mt-3">
          {isListening ? 'Listening...' : isProcessing ? 'Processing...' : 'Tap to speak'}
        </p>
        <span className="badge badge-info mt-2 text-xs">{engineMode} engine</span>
      </div>

      {/* Transcript */}
      <div className="flex-1 overflow-auto p-3">
        <p className="text-xs font-semibold text-tertiary uppercase tracking-wider mb-2">Transcript</p>
        {currentTranscript ? (
          <p className="text-sm text-primary leading-relaxed whitespace-pre-wrap">{currentTranscript}</p>
        ) : (
          <p className="text-xs text-tertiary italic">Your words will appear here...</p>
        )}
        {interimTranscript && (
          <p className="text-sm text-secondary italic mt-2">{interimTranscript}</p>
        )}
        <div ref={transcriptEndRef} />
      </div>

      {/* Quick Commands */}
      <div className="p-3 border-t border-secondary">
        <p className="text-xs font-semibold text-tertiary uppercase tracking-wider mb-2">Quick Commands</p>
        <div className="flex flex-wrap gap-1">
          {['Create function', 'Explain code', 'Fix error', 'Add tests'].map((cmd) => (
            <button
              key={cmd}
              onClick={() => onQuickCommand(cmd)}
              className="text-xs px-2 py-1 bg-tertiary rounded text-secondary cursor-pointer hover:text-primary hover:bg-elevated transition-colors"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function CopilotPanel({
  aiProvider,
  streaming,
  input,
  onInputChange,
  onSubmit,
  messages,
}: {
  aiProvider: string;
  streaming: boolean;
  input: string;
  onInputChange: (v: string) => void;
  onSubmit: () => void;
  messages: { role: string; content: string }[];
}) {
  return (
    <div className="w-80 bg-secondary border-l border-secondary flex flex-col animate-slide-in">
      <div className="p-3 border-b border-secondary flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          AI Copilot
        </h3>
        <span className={`badge ${aiProvider === 'none' ? 'badge-warning' : 'badge-success'}`}>
          {aiProvider === 'none' ? 'Not Configured' : aiProvider}
        </span>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-auto p-3 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-xs text-tertiary mb-2">Ask me anything about your code</p>
            <p className="text-xs text-tertiary">Generate, explain, debug, or refactor</p>
          </div>
        ) : (
          messages.slice(-10).map((m, i) => (
            <div key={i} className={`text-sm ${m.role === 'user' ? 'text-right' : ''}`}>
              <div
                className={`inline-block px-3 py-2 rounded-lg max-w-full ${
                  m.role === 'user' ? 'bg-accent-secondary text-white' : 'bg-tertiary text-primary'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{m.content}</p>
              </div>
            </div>
          ))
        )}
        {streaming && <p className="text-xs text-tertiary animate-pulse">AI is typing...</p>}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-secondary">
        <textarea
          className="textarea text-sm"
          placeholder={aiProvider === 'none' ? 'Configure AI in Settings to enable copilot' : 'Ask about your code...'}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSubmit(); } }}
          disabled={aiProvider === 'none' || streaming}
          rows={3}
        />
        <button
          className="btn btn-primary btn-sm w-full mt-2"
          onClick={onSubmit}
          disabled={aiProvider === 'none' || !input.trim() || streaming}
        >
          {streaming ? <span className="animate-spin">⟳</span> : 'Send'}
        </button>
      </div>
    </div>
  );
}

function TerminalPanel() {
  const executionResult = useAppStore((s) => s.executionResult);
  const isExecuting = useAppStore((s) => s.isExecuting);

  return (
    <div className="h-40 bg-primary border-t border-secondary flex flex-col">
      <div className="h-8 flex items-center justify-between px-3 border-b border-secondary">
        <span className="text-xs font-semibold text-tertiary uppercase">Terminal</span>
        {isExecuting && <span className="text-xs text-accent-primary animate-pulse">Executing...</span>}
      </div>
      <div className="flex-1 overflow-auto p-3 font-mono text-sm">
        {isExecuting && <p className="text-accent-primary">Running...</p>}
        {executionResult && (
          <>
            {executionResult.success ? (
              <p className="text-success">✓ Output:</p>
            ) : (
              <p className="text-error">✗ Error:</p>
            )}
            <pre className="text-secondary mt-1 whitespace-pre-wrap">{executionResult.output || executionResult.error}</pre>
            <p className="text-tertiary text-xs mt-2">{executionResult.durationMs}ms</p>
          </>
        )}
        {!isExecuting && !executionResult && <p className="text-tertiary">Ready. Click "Run" to execute code.</p>}
      </div>
    </div>
  );
}

// --- Safe Code Execution Sandbox (Pyodide for Python, iframe-sandboxed JS) ---
async function executeInSandbox(code: string, language: ProgrammingLanguage): Promise<{
  success: boolean;
  output: string;
  error: string | null;
  language: ProgrammingLanguage;
  durationMs: number;
}> {
  const start = Date.now();
  try {
    if (language === 'javascript') {
      // Execute in a sandboxed iframe — isolated from the main page context
      const result = await runJSInIframe(code, 2000);
      return { success: true, output: result, error: null, language, durationMs: Date.now() - start };
    }
    if (language === 'python') {
      // Load Pyodide from CDN and execute
      if (!(window as any).pyodide) {
        await loadPyodideScript();
      }
      const pyodide = (window as any).pyodide;
      const output: string[] = [];
      pyodide.setStdout({ batched: (s: string) => output.push(s) });
      pyodide.setStderr({ batched: (s: string) => output.push(`STDERR: ${s}`) });
      await runWithTimeout(10000, () => pyodide.runPythonAsync(code));
      return { success: true, output: output.join('\n') || '(no output)', error: null, language, durationMs: Date.now() - start };
    }
    return { success: false, output: '', error: `Execution not supported for ${language} in browser sandbox`, language, durationMs: Date.now() - start };
  } catch (error) {
    return { success: false, output: '', error: error instanceof Error ? error.message : 'Execution failed', language, durationMs: Date.now() - start };
  }
}

/**
 * Execute JavaScript in a sandboxed iframe.
 * The iframe has `sandbox` attribute with no permissions except allow-scripts,
 * so the code cannot access the parent page's DOM, localStorage, or make cross-origin requests.
 */
function runJSInIframe(code: string, timeoutMs: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    // Sandboxed: scripts allowed, but no same-origin access, no DOM, no network
    iframe.setAttribute('sandbox', 'allow-scripts');
    const doc = iframe.contentDocument;
    if (!doc) {
      reject(new Error('Could not create sandbox iframe'));
      return;
    }

    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Execution timed out'));
    }, timeoutMs);

    function cleanup() {
      clearTimeout(timeout);
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }

    // Capture console.log from within the iframe and send it back via postMessage
    const sandboxCode = `
      <script>
        var _logs = [];
        var _error = null;
        var _consoleLog = console.log.bind(console);
        console.log = function() {
          _logs.push(Array.prototype.slice.call(arguments).map(function(a){ try { return String(a); } catch(e) { return '[unprintable]'; } }).join(' '));
          try { parent.postMessage({ type: 'codesvoice:log', data: _logs.join('\\n') }, '*'); } catch(e) {}
        };
        window.addEventListener('error', function(e) {
          _error = e.message;
          try { parent.postMessage({ type: 'codesvoice:error', message: e.message }, '*'); } catch(err) {}
        });
        try {
          (function() { ${code} })();
          parent.postMessage({ type: 'codesvoice:done', logs: _logs.join('\\n'), error: _error }, '*');
        } catch (e) {
          parent.postMessage({ type: 'codesvoice:error', message: e.message }, '*');
        }
      <\/script>
    `;
    doc.open();
    doc.write(sandboxCode);
    doc.close();

    iframe.parentNode?.appendChild(iframe);

    const handler = (event: MessageEvent) => {
      if (event.source !== iframe.contentWindow) return;
      const data = event.data;
      if (data?.type === 'codesvoice:done') {
        cleanup();
        window.removeEventListener('message', handler);
        if (data.error) {
          reject(new Error(data.error));
        } else {
          resolve(data.logs || '(no output)');
        }
      } else if (data?.type === 'codesvoice:error') {
        cleanup();
        window.removeEventListener('message', handler);
        reject(new Error(data.message || 'Runtime error'));
      }
    };
    window.addEventListener('message', handler);
  });
}

function runWithTimeout<T>(ms: number, fn: () => T | Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Execution timed out')), ms);
    Promise.resolve(fn())
      .then((r) => { clearTimeout(timer); resolve(r); })
      .catch((e) => { clearTimeout(timer); reject(e); });
  });
}

async function loadPyodideScript() {
  if ((window as any).pyodide) return;
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js';
    script.onload = async () => {
      (window as any).pyodide = await (window as any).loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/' });
      resolve();
    };
    script.onerror = () => reject(new Error('Failed to load Pyodide'));
    document.head.appendChild(script);
  });
}

function detectLanguageFromName(name: string): ProgrammingLanguage {
  const ext = name.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'js': return 'javascript';
    case 'ts': return 'typescript';
    case 'py': return 'python';
    case 'java': return 'java';
    case 'c': return 'c';
    case 'cpp': case 'cc': case 'cxx': return 'cpp';
    case 'html': case 'htm': return 'html';
    case 'css': return 'css';
    case 'sql': return 'sql';
    default: return 'plaintext';
  }
}
