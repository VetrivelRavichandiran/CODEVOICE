/**
 * Voice-to-Code Intelligence Engine
 * 
 * Transforms natural spoken instructions into structured, editable code.
 * Handles intent classification, language detection, and code generation.
 * Works with AI providers for actual code synthesis.
 */

import type { ProgrammingLanguage, IntentType, VoiceCommand } from '../types';

// Programming language keywords and patterns for detection
const LANGUAGE_PATTERNS: Record<ProgrammingLanguage, string[]> = {
  javascript: ['function', 'const', 'let', 'var', 'arrow', 'react', 'component', 'import', 'export', 'async', 'await', 'promise', 'json', 'dom', 'document', 'window'],
  typescript: ['interface', 'type ', 'enum', 'generics', 'generic', 'typed', 'typescript', 'ts:', 'string:', 'number:', 'boolean:'],
  python: ['def ', 'print(', 'python', 'import ', 'class ', 'lambda', 'list comprehension', 'django', 'flask', 'pandas', 'numpy', 'self:'],
  java: ['public static void', 'class ', 'java', 'system.out', 'string[] args', 'jvm', 'maven', 'spring', 'junit'],
  c: ['#include', 'printf', 'scanf', 'int main', 'void main', 'pointer', 'malloc', 'c language', 'stdio', 'conio'],
  cpp: ['iostream', 'namespace', 'std::', 'cout', 'cin', 'cpp', 'c++', 'template', 'class ', 'vector', 'string'],
  html: ['html', 'div', 'tag', 'element', 'document', 'body', 'head', 'section', 'header', 'footer', 'responsive'],
  css: ['color', 'margin', 'padding', 'flexbox', 'grid', 'responsive', 'style', 'css', 'selector', 'hover', 'animation', 'transition'],
  sql: ['select', 'from', 'where', 'insert', 'update', 'delete', 'join', 'table', 'database', 'query', 'sql', 'primary key'],
  plaintext: [],
};

// Intent classification patterns
const INTENT_PATTERNS: Record<IntentType, string[]> = {
  generate: ['create', 'write', 'generate', 'make', 'build', 'produce', 'design', 'implement', 'develop', 'add'],
  edit: ['change', 'modify', 'update', 'edit', 'replace', 'alter', 'fix the', 'adjust'],
  explain: ['explain', 'what does', 'how does', 'describe', 'walk me through', 'tell me about', 'clarify'],
  fix: ['fix', 'correct', 'debug', 'resolve', 'repair', 'error', 'bug', 'issue', 'problem', 'broken'],
  refactor: ['refactor', 'restructure', 'clean up', 'optimize', 'improve', 'simplify', 'reorganize', 'rearrange'],
  test: ['test', 'unit test', 'write tests', 'testing', 'spec', 'jest', 'pytest', 'verify', 'validate'],
  format: ['format', 'pretty print', 'indent', 'style', 'organize code', 'clean formatting'],
  command: ['run', 'execute', 'start', 'stop', 'save', 'open', 'close', 'switch', 'navigate', 'undo', 'redo'],
};

/**
 * Detect programming language from spoken instruction
 */
export function detectLanguage(text: string): ProgrammingLanguage {
  const lower = text.toLowerCase();

  // Explicit language mentions
  if (/\b(typescript|ts:)\b/.test(lower)) return 'typescript';
  if (/\b(python|py)\b/.test(lower)) return 'python';
  if (/\bjava\b/.test(lower) && !/javascript/.test(lower)) return 'java';
  if (/\b(javascript|js)\b/.test(lower)) return 'javascript';
  if (/\b(c\+\+|cpp|c plus)\b/.test(lower)) return 'cpp';
  if (/\b(c language|^\bc\b)\b/.test(lower)) return 'c';
  if (/\b(html|hyperlink|markup)\b/.test(lower)) return 'html';
  if (/\b(css|cascading style)\b/.test(lower)) return 'css';
  if (/\b(sql|database query|select from)\b/.test(lower)) return 'sql';

  // Keyword scoring
  let bestLang: ProgrammingLanguage = 'plaintext';
  let bestScore = 0;

  for (const [lang, patterns] of Object.entries(LANGUAGE_PATTERNS) as [ProgrammingLanguage, string[]][]) {
    let score = 0;
    for (const pattern of patterns) {
      if (lower.includes(pattern.toLowerCase())) {
        score += pattern.length; // Longer matches weigh more
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestLang = lang;
    }
  }

  return bestLang;
}

/**
 * Classify intent from spoken instruction
 */
export function classifyIntent(text: string): IntentType {
  const lower = text.toLowerCase();

  let bestIntent: IntentType = 'generate';
  let bestScore = 0;

  for (const [intent, patterns] of Object.entries(INTENT_PATTERNS) as [IntentType, string[]][]) {
    let score = 0;
    for (const pattern of patterns) {
      if (lower.includes(pattern)) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  return bestIntent;
}

/**
 * Extract parameters from voice command
 */
export function extractParams(text: string, intent: IntentType): Record<string, string> {
  const params: Record<string, string> = {};
  const lower = text.toLowerCase();

  // Extract language
  params.language = detectLanguage(text);

  // Extract target (function name, variable, component, etc.)
  const targetMatch = text.match(/(?:function|component|class|variable|file|button|input|form|component named)\s+["']?([a-zA-Z_][a-zA-Z0-9_]*)["']?/i);
  if (targetMatch) {
    params.target = targetMatch[1];
  }

  // Extract description (what to build)
  const descMatch = text.match(/(?:to|for|that|which|to do|that does)\s+(.+)/i);
  if (descMatch) {
    params.description = descMatch[1].trim();
  }

  // Extract existing code reference
  if (intent === 'explain' || intent === 'fix' || intent === 'refactor') {
    params.context = 'selected'; // Refers to currently selected code
  }

  // Extract framework hints
  if (/\breact\b/.test(lower)) params.framework = 'react';
  if (/\bvue\b/.test(lower)) params.framework = 'vue';
  if (/\bangular\b/.test(lower)) params.framework = 'angular';
  if (/\bexpress\b/.test(lower)) params.framework = 'express';
  if (/\bdjango\b/.test(lower)) params.framework = 'django';
  if (/\bflask\b/.test(lower)) params.framework = 'flask';
  if (/\bspring\b/.test(lower)) params.framework = 'spring';

  return params;
}

/**
 * Normalize programming terminology in transcript
 * Fixes common speech-to-text errors for technical vocabulary
 */
export function normalizeTerminology(text: string): string {
  const corrections: Record<string, string> = {
    // Common STT errors
    'console log': 'console.log',
    'console.log': 'console.log',
    'console dot log': 'console.log',
    'function name': 'function name',
    'arrow function': 'arrow function',
    'fat arrow': '=>',
    'double equals': '==',
    'triple equals': '===',
    'not equals': '!=',
    'strict equals': '===',
    'null coalescing': '??',
    'optional chaining': '?.',
    'spread operator': '...',
    'rest operator': '...',
    'template literal': 'template literal',
    'back tick': '`',
    'backtick': '`',
    'single quote': "'",
    'double quote': '"',
    'curly brace': '{}',
    'square bracket': '[]',
    'parenthesis': '()',
    'semicolon': ';',
    'colon': ':',
    'comma': ',',
    'underscore': '_',
    'hyphen': '-',
    'dot notation': 'dot notation',
    'camel case': 'camelCase',
    'pascal case': 'PascalCase',
    'snake case': 'snake_case',
    'kebab case': 'kebab-case',
    // Framework terms
    'react hook': 'React hook',
    'use state': 'useState',
    'use effect': 'useEffect',
    'use memo': 'useMemo',
    'use callback': 'useCallback',
    'use ref': 'useRef',
    'use context': 'useContext',
    'use reducer': 'useReducer',
    'async await': 'async/await',
    'promise': 'Promise',
    'arrow': '=>',
  };

  let result = text;
  for (const [from, to] of Object.entries(corrections)) {
    const regex = new RegExp(`\\b${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    result = result.replace(regex, to);
  }

  return result;
}

/**
 * Parse a voice command into structured form
 */
export function parseVoiceCommand(text: string): VoiceCommand {
  const normalized = normalizeTerminology(text);
  const intent = classifyIntent(normalized);
  const language = detectLanguage(normalized);
  const params = extractParams(normalized, intent);

  return {
    id: crypto.randomUUID(),
    phrase: text,
    intent,
    language,
    params,
    timestamp: Date.now(),
  };
}

/**
 * Build a structured prompt for AI code generation
 */
export function buildCodePrompt(command: VoiceCommand, selectedCode?: string): string {
  const { intent, language, params } = command;
  const langLabel = language === 'plaintext' ? 'general programming' : language;

  switch (intent) {
    case 'generate':
      return `Write ${langLabel} code for: "${params.description || command.phrase}". ` +
        `${params.target ? `Name it "${params.target}". ` : ''}` +
        `${params.framework ? `Use ${params.framework} framework. ` : ''}` +
        `Provide clean, well-commented, production-ready code.`;

    case 'edit':
      return `Modify the following ${langLabel} code: "${params.description || command.phrase}". ` +
        (selectedCode ? `Current code:\n${selectedCode}` : 'No code selected.');

    case 'explain':
      return `Explain the following ${langLabel} code in simple terms:\n${selectedCode || 'No code selected.'}`;

    case 'fix':
      return `Find and fix errors in this ${langLabel} code:\n${selectedCode || 'No code selected.'} ` +
        `Description of issue: "${params.description || 'Unknown'}"`;

    case 'refactor':
      return `Refactor this ${langLabel} code to be cleaner and more efficient:\n${selectedCode || 'No code selected.'}`;

    case 'test':
      return `Write unit tests for this ${langLabel} code:\n${selectedCode || 'No code selected.'} ` +
        `Use appropriate testing framework for ${language}.`;

    case 'format':
      return `Format and style this ${langLabel} code properly:\n${selectedCode || 'No code selected.'}`;

    case 'command':
      return `[System command: ${command.phrase}]`;

    default:
      return command.phrase;
  }
}

/**
 * Extract code from AI response (handles markdown code blocks)
 */
export function extractCodeFromResponse(response: string): { code: string; language: string | null } {
  // Match markdown code blocks
  const codeBlockMatch = response.match(/```(\w+)?\n([\s\S]*?)```/);
  if (codeBlockMatch) {
    return {
      code: codeBlockMatch[2].trim(),
      language: codeBlockMatch[1] || null,
    };
  }

  // Try to detect code-like content
  const codeLines = response.split('\n').filter((line) =>
    /[\{\}\(\)\[\];=]/.test(line) || line.trim().startsWith('def ') ||
    line.trim().startsWith('function ') || line.trim().startsWith('import ')
  );

  if (codeLines.length > 2) {
    return { code: codeLines.join('\n').trim(), language: null };
  }

  return { code: response.trim(), language: null };
}
