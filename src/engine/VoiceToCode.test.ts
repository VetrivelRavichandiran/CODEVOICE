import { describe, it, expect } from 'vitest';
import {
  detectLanguage,
  classifyIntent,
  normalizeTerminology,
  parseVoiceCommand,
  buildCodePrompt,
  extractCodeFromResponse,
} from '../engine/VoiceToCode';

describe('detectLanguage', () => {
  it('detects Python', () => {
    expect(detectLanguage('Write a Python function')).toBe('python');
    expect(detectLanguage('create a def statement')).toBe('python');
  });

  it('detects JavaScript', () => {
    expect(detectLanguage('Create a React component')).toBe('javascript');
    expect(detectLanguage('write a function with const and arrow')).toBe('javascript');
  });

  it('detects TypeScript', () => {
    expect(detectLanguage('Write TypeScript with interface')).toBe('typescript');
    expect(detectLanguage('create an interface type')).toBe('typescript');
  });

  it('detects HTML', () => {
    expect(detectLanguage('Create a responsive navigation bar')).toBe('html');
    expect(detectLanguage('add a div element')).toBe('html');
  });

  it('detects CSS', () => {
    expect(detectLanguage('style with flexbox and margin')).toBe('css');
    expect(detectLanguage('add hover animation')).toBe('css');
  });

  it('detects SQL', () => {
    expect(detectLanguage('Write a select query')).toBe('sql');
    expect(detectLanguage('create a table with primary key')).toBe('sql');
  });

  it('defaults to plaintext', () => {
    expect(detectLanguage('hello world')).toBe('plaintext');
  });
});

describe('classifyIntent', () => {
  it('classifies generate intent', () => {
    expect(classifyIntent('Create a login form')).toBe('generate');
    expect(classifyIntent('Write a function')).toBe('generate');
    expect(classifyIntent('Build a component')).toBe('generate');
  });

  it('classifies explain intent', () => {
    expect(classifyIntent('Explain this code')).toBe('explain');
    expect(classifyIntent('What does this function do')).toBe('explain');
  });

  it('classifies fix intent', () => {
    expect(classifyIntent('Fix this error')).toBe('fix');
    expect(classifyIntent('Debug the bug')).toBe('fix');
    expect(classifyIntent('Correct the issue')).toBe('fix');
  });

  it('classifies test intent', () => {
    expect(classifyIntent('Generate unit tests')).toBe('test');
    expect(classifyIntent('Write pytest for this')).toBe('test');
  });

  it('classifies format intent', () => {
    expect(classifyIntent('Format the code')).toBe('format');
    expect(classifyIntent('Pretty print')).toBe('format');
  });

  it('classifies command intent', () => {
    expect(classifyIntent('Save the file')).toBe('command');
    expect(classifyIntent('Run the code')).toBe('command');
    expect(classifyIntent('Undo')).toBe('command');
  });
});

describe('normalizeTerminology', () => {
  it('normalizes React hooks', () => {
    expect(normalizeTerminology('use state')).toBe('useState');
    expect(normalizeTerminology('use effect')).toBe('useEffect');
  });

  it('normalizes operators', () => {
    expect(normalizeTerminology('triple equals')).toBe('===');
    expect(normalizeTerminology('fat arrow')).toBe('=>');
    expect(normalizeTerminology('spread operator')).toBe('...');
  });

  it('normalizes casing conventions', () => {
    expect(normalizeTerminology('camel case')).toBe('camelCase');
    expect(normalizeTerminology('pascal case')).toBe('PascalCase');
    expect(normalizeTerminology('snake case')).toBe('snake_case');
  });
});

describe('parseVoiceCommand', () => {
  it('parses a generate command', () => {
    const cmd = parseVoiceCommand('Create a React login component');
    expect(cmd.intent).toBe('generate');
    expect(cmd.language).toBe('javascript');
    expect(cmd.params.language).toBe('javascript');
  });

  it('extracts target from explicit patterns', () => {
    const cmd = parseVoiceCommand('Create a function calculateTotal');
    expect(cmd.params.target).toBe('calculateTotal');
  });

  it('parses an explain command', () => {
    const cmd = parseVoiceCommand('Explain this function');
    expect(cmd.intent).toBe('explain');
    expect(cmd.params.context).toBe('selected');
  });

  it('generates unique IDs', () => {
    const a = parseVoiceCommand('test');
    const b = parseVoiceCommand('test');
    expect(a.id).not.toBe(b.id);
  });
});

describe('buildCodePrompt', () => {
  it('builds a generate prompt', () => {
    const cmd = parseVoiceCommand('Create a Python factorial function');
    const prompt = buildCodePrompt(cmd);
    expect(prompt).toContain('python');
    expect(prompt).toContain('factorial');
  });

  it('builds an explain prompt with context', () => {
    const cmd = parseVoiceCommand('Explain this');
    const prompt = buildCodePrompt(cmd, 'def foo(): pass');
    expect(prompt).toContain('def foo(): pass');
  });
});

describe('extractCodeFromResponse', () => {
  it('extracts markdown code block', () => {
    const response = 'Here is the code:\n```python\ndef hello():\n    print("hi")\n```';
    const { code, language } = extractCodeFromResponse(response);
    expect(language).toBe('python');
    expect(code).toContain('def hello()');
  });

  it('handles no code block', () => {
    const response = 'Just plain text';
    const { code } = extractCodeFromResponse(response);
    expect(code).toBe('Just plain text');
  });
});
