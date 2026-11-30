/**
 * CODEVOICE Application State Store
 * 
 * Centralized state management using Zustand.
 * Handles projects, files, speech engine state, AI config, and session stats.
 */

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  Project, FileNode, EngineMode, RecognitionStatus,
  AIProvider, SpeechConfig, AIConfig, SessionStats,
  TranscriptionEntry, VoiceCommand, AIChatMessage, ExecutionResult,
  ProgrammingLanguage,
} from '../types';

interface AppState {
  // Projects & Files
  projects: Project[];
  activeProjectId: string | null;
  activeFileId: string | null;

  // Speech Engine
  engineMode: EngineMode;
  recognitionStatus: RecognitionStatus;
  currentTranscript: string;
  interimTranscript: string;
  transcriptionHistory: TranscriptionEntry[];
  speechConfig: SpeechConfig;

  // AI Copilot
  aiProvider: AIProvider;
  aiConfig: AIConfig;
  aiChatHistory: AIChatMessage[];
  isAiStreaming: boolean;

  // Voice Commands
  voiceCommands: VoiceCommand[];

  // Code Execution
  executionResult: ExecutionResult | null;
  isExecuting: boolean;

  // Session Stats
  stats: SessionStats;

  // UI State
  currentView: 'landing' | 'dashboard' | 'workspace' | 'settings';
  sidebarOpen: boolean;
  showConfirmation: boolean;
  confirmationMessage: string;
  confirmationCallback: (() => void) | null;

  // Actions - Projects
  createProject: (name: string) => void;
  setActiveProject: (id: string) => void;
  deleteProject: (id: string) => void;
  saveProject: () => void;

  // Actions - Files
  createFile: (name: string, language: ProgrammingLanguage, content?: string) => void;
  setActiveFile: (id: string) => void;
  updateFileContent: (id: string, content: string) => void;
  deleteFile: (id: string) => void;
  renameFile: (id: string, name: string) => void;
  exportProject: (projectId: string) => Project;
  importProject: (data: unknown) => Project | null;

  // Actions - Speech
  setEngineMode: (mode: EngineMode) => void;
  setRecognitionStatus: (status: RecognitionStatus) => void;
  addTranscript: (text: string, engine: EngineMode, language: string, confidence?: number) => void;
  setInterimTranscript: (text: string) => void;
  clearTranscript: () => void;
  updateSpeechConfig: (config: Partial<SpeechConfig>) => void;

  // Actions - AI
  setAIProvider: (provider: AIProvider) => void;
  updateAIConfig: (config: Partial<AIConfig>) => void;
  addChatMessage: (message: Omit<AIChatMessage, 'id' | 'timestamp'>) => void;
  setAiStreaming: (streaming: boolean) => void;
  clearChatHistory: () => void;

  // Actions - Voice Commands
  addVoiceCommand: (command: VoiceCommand) => void;

  // Actions - Execution
  setExecutionResult: (result: ExecutionResult | null) => void;
  setExecuting: (executing: boolean) => void;

  // Actions - UI
  setCurrentView: (view: 'landing' | 'dashboard' | 'workspace' | 'settings') => void;
  toggleSidebar: () => void;
  showConfirm: (message: string, callback: () => void) => void;
  dismissConfirmation: () => void;

  // Persistence
  loadFromStorage: () => void;
  persistToStorage: () => void;
}

const STORAGE_KEY = 'codesvoice_state';

const defaultSpeechConfig: SpeechConfig = {
  engineMode: 'local',
  language: 'en-US',
  model: 'Xenova/whisper-tiny.en',
  continuous: true,
  vadEnabled: true,
  cloudProvider: null,
  cloudEndpoint: null,
};

const defaultAIConfig: AIConfig = {
  provider: 'none',
  apiKey: '',
  model: 'gpt-4o',
  temperature: 0.3,
  streaming: true,
};

const defaultStats: SessionStats = {
  totalSessions: 0,
  totalVoiceCommands: 0,
  totalWordsTranscribed: 0,
  totalCodeGenerated: 0,
  timeSavedMinutes: 0,
  activeEngine: 'local',
  aiProvider: 'none',
};

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  projects: [],
  activeProjectId: null,
  activeFileId: null,

  engineMode: 'local',
  recognitionStatus: 'idle',
  currentTranscript: '',
  interimTranscript: '',
  transcriptionHistory: [],
  speechConfig: defaultSpeechConfig,

  aiProvider: 'none',
  aiConfig: defaultAIConfig,
  aiChatHistory: [],
  isAiStreaming: false,

  voiceCommands: [],

  executionResult: null,
  isExecuting: false,

  stats: defaultStats,

  currentView: 'landing',
  sidebarOpen: true,
  showConfirmation: false,
  confirmationMessage: '',
  confirmationCallback: null,

  // Project actions
  createProject: (name) => {
    const project: Project = {
      id: uuidv4(),
      name,
      files: [],
      activeFileId: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set((state) => ({
      projects: [...state.projects, project],
      activeProjectId: project.id,
      activeFileId: null,
    }));
    get().persistToStorage();
  },

  setActiveProject: (id) => {
    const project = get().projects.find((p) => p.id === id);
    set({
      activeProjectId: id,
      activeFileId: project?.activeFileId ?? project?.files[0]?.id ?? null,
    });
  },

  deleteProject: (id) => {
    set((state) => {
      const projects = state.projects.filter((p) => p.id !== id);
      return {
        projects,
        activeProjectId: state.activeProjectId === id ? (projects[0]?.id ?? null) : state.activeProjectId,
      };
    });
    get().persistToStorage();
  },

  saveProject: () => {
    set((state) => {
      const projects = state.projects.map((p) =>
        p.id === state.activeProjectId ? { ...p, updatedAt: Date.now() } : p
      );
      return { projects };
    });
    get().persistToStorage();
  },

  // File actions
  createFile: (name, language, content = '') => {
    const file: FileNode = {
      id: uuidv4(),
      name,
      language,
      content,
      isDirty: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set((state) => {
      const projects = state.projects.map((p) =>
        p.id === state.activeProjectId
          ? { ...p, files: [...p.files, file], activeFileId: file.id, updatedAt: Date.now() }
          : p
      );
      return { projects, activeFileId: file.id };
    });
    get().persistToStorage();
  },

  setActiveFile: (id) => {
    set((state) => {
      const projects = state.projects.map((p) =>
        p.id === state.activeProjectId ? { ...p, activeFileId: id } : p
      );
      return { projects, activeFileId: id };
    });
  },

  updateFileContent: (id, content) => {
    set((state) => {
      const projects = state.projects.map((p) =>
        p.id === state.activeProjectId
          ? {
              ...p,
              files: p.files.map((f) =>
                f.id === id ? { ...f, content, isDirty: true, updatedAt: Date.now() } : f
              ),
              updatedAt: Date.now(),
            }
          : p
      );
      return { projects };
    });
  },

  deleteFile: (id) => {
    set((state) => {
      const projects = state.projects.map((p) => {
        if (p.id !== state.activeProjectId) return p;
        const files = p.files.filter((f) => f.id !== id);
        return {
          ...p,
          files,
          activeFileId: p.activeFileId === id ? (files[0]?.id ?? null) : p.activeFileId,
          updatedAt: Date.now(),
        };
      });
      return { projects };
    });
    get().persistToStorage();
  },

  renameFile: (id, name) => {
    set((state) => {
      const projects = state.projects.map((p) =>
        p.id === state.activeProjectId
          ? {
              ...p,
              files: p.files.map((f) => (f.id === id ? { ...f, name, updatedAt: Date.now() } : f)),
              updatedAt: Date.now(),
            }
          : p
      );
      return { projects };
    });
    get().persistToStorage();
  },

  exportProject: (projectId) => {
    const project = get().projects.find((p) => p.id === projectId);
    if (!project) throw new Error('Project not found');
    return { ...project, createdAt: project.createdAt, updatedAt: project.updatedAt };
  },

  importProject: (data) => {
    try {
      const raw = data as { name?: string; files?: Array<{ name: string; language: ProgrammingLanguage; content: string }>; };
      if (!raw || !raw.name || !Array.isArray(raw.files)) return null;
      const project: Project = {
        id: uuidv4(),
        name: raw.name,
        files: raw.files.map((f) => ({
          id: uuidv4(),
          name: f.name,
          language: f.language,
          content: f.content ?? '',
          isDirty: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        })),
        activeFileId: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      set((state) => ({ projects: [...state.projects, project] }));
      get().persistToStorage();
      return project;
    } catch {
      return null;
    }
  },

  // Speech actions
  setEngineMode: (mode) => {
    set({ engineMode: mode, speechConfig: { ...get().speechConfig, engineMode: mode } });
    get().persistToStorage();
  },

  setRecognitionStatus: (status) => set({ recognitionStatus: status }),

  addTranscript: (text, engine, language, confidence) => {
    const entry: TranscriptionEntry = {
      id: uuidv4(),
      text,
      timestamp: Date.now(),
      engine,
      language,
      confidence,
    };
    set((state) => {
      const words = text.split(/\s+/).length;
      return {
        currentTranscript: text,
        interimTranscript: '',
        transcriptionHistory: [entry, ...state.transcriptionHistory].slice(0, 100),
        stats: {
          ...state.stats,
          totalWordsTranscribed: state.stats.totalWordsTranscribed + words,
        },
      };
    });
    get().persistToStorage();
  },

  setInterimTranscript: (text) => set({ interimTranscript: text, currentTranscript: text }),
  clearTranscript: () => set({ currentTranscript: '', interimTranscript: '' }),

  updateSpeechConfig: (config) =>
    set((state) => ({ speechConfig: { ...state.speechConfig, ...config } })),

  // AI actions
  setAIProvider: (provider) => {
    set({ aiProvider: provider, aiConfig: { ...get().aiConfig, provider } });
    get().persistToStorage();
  },

  updateAIConfig: (config) =>
    set((state) => {
      const newConfig = { ...state.aiConfig, ...config };
      return {
        aiConfig: newConfig,
        aiProvider: config.provider ?? state.aiProvider,
      };
    }),

  addChatMessage: (message) =>
    set((state) => ({
      aiChatHistory: [
        ...state.aiChatHistory,
        { ...message, id: uuidv4(), timestamp: Date.now() },
      ],
    })),

  setAiStreaming: (streaming) => set({ isAiStreaming: streaming }),
  clearChatHistory: () => set({ aiChatHistory: [] }),

  // Voice command actions
  addVoiceCommand: (command) =>
    set((state) => ({
      voiceCommands: [command, ...state.voiceCommands].slice(0, 200),
      stats: {
        ...state.stats,
        totalVoiceCommands: state.stats.totalVoiceCommands + 1,
      },
    })),

  // Execution actions
  setExecutionResult: (result) => set({ executionResult: result }),
  setExecuting: (executing) => set({ isExecuting: executing }),

  // UI actions
  setCurrentView: (view) => set({ currentView: view }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  showConfirm: (message, callback) =>
    set({ showConfirmation: true, confirmationMessage: message, confirmationCallback: callback }),

  dismissConfirmation: () =>
    set({ showConfirmation: false, confirmationMessage: '', confirmationCallback: null }),

  // Persistence
  loadFromStorage: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      set({
        projects: data.projects ?? [],
        activeProjectId: data.activeProjectId ?? null,
        activeFileId: data.activeFileId ?? null,
        speechConfig: data.speechConfig ?? defaultSpeechConfig,
        aiConfig: data.aiConfig ?? defaultAIConfig,
        aiProvider: data.aiProvider ?? 'none',
        stats: data.stats ?? defaultStats,
        transcriptionHistory: data.transcriptionHistory ?? [],
        voiceCommands: data.voiceCommands ?? [],
      });
    } catch {
      // Storage corrupt, ignore
    }
  },

  persistToStorage: () => {
    try {
      const state = get();
      const data = {
        projects: state.projects,
        activeProjectId: state.activeProjectId,
        activeFileId: state.activeFileId,
        speechConfig: state.speechConfig,
        aiConfig: state.aiConfig,
        aiProvider: state.aiProvider,
        stats: state.stats,
        transcriptionHistory: state.transcriptionHistory.slice(0, 50),
        voiceCommands: state.voiceCommands.slice(0, 50),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage full or unavailable
    }
  },
}));
