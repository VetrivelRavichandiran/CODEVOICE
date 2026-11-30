// CODEVOICE Type Definitions

export type EngineMode = 'local' | 'native' | 'auto' | 'cloud';
export type RecognitionStatus = 'idle' | 'loading' | 'listening' | 'processing' | 'error' | 'model-downloading';
export type AIProvider = 'openai' | 'gemini' | 'anthropic' | 'none';
export type ProgrammingLanguage = 'javascript' | 'typescript' | 'python' | 'java' | 'c' | 'cpp' | 'html' | 'css' | 'sql' | 'plaintext';
export type IntentType = 'generate' | 'edit' | 'explain' | 'fix' | 'refactor' | 'test' | 'format' | 'command';

export interface FileNode {
  id: string;
  name: string;
  language: ProgrammingLanguage;
  content: string;
  isDirty: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Project {
  id: string;
  name: string;
  files: FileNode[];
  activeFileId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface TranscriptionEntry {
  id: string;
  text: string;
  timestamp: number;
  engine: EngineMode;
  language: string;
  confidence?: number;
}

export interface VoiceCommand {
  id: string;
  phrase: string;
  intent: IntentType;
  language: ProgrammingLanguage | null;
  params: Record<string, string>;
  timestamp: number;
}

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  model: string;
  temperature: number;
  streaming: boolean;
}

export interface SpeechConfig {
  engineMode: EngineMode;
  language: string;
  model: string;
  continuous: boolean;
  vadEnabled: boolean;
  cloudProvider: string | null;
  cloudEndpoint: string | null;
}

export interface SessionStats {
  totalSessions: number;
  totalVoiceCommands: number;
  totalWordsTranscribed: number;
  totalCodeGenerated: number;
  timeSavedMinutes: number;
  activeEngine: EngineMode;
  aiProvider: AIProvider;
}

export interface ExecutionResult {
  success: boolean;
  output: string;
  error: string | null;
  language: ProgrammingLanguage;
  durationMs: number;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  relatedFileId?: string;
}

export interface RecognitionTelemetry {
  engine: string;
  latency: number;
  confidence: number;
  fallbackActivated: boolean;
  fallbackFrom?: string;
  fallbackTo?: string;
}
