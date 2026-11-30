/**
 * AI Coding Copilot Layer
 * 
 * Provider-independent interface for AI code assistance.
 * Supports OpenAI, Google Gemini, and Anthropic.
 * All API calls route through a secure backend proxy — keys never in browser.
 */

import type { AIProvider, AIChatMessage, ProgrammingLanguage } from '../types';

export interface AIConfig {
  provider: AIProvider;
  backendUrl: string; // Secure proxy endpoint
  model: string;
  temperature: number;
  streaming: boolean;
}

export interface AICompletionOptions {
  prompt: string;
  context?: string; // Selected code context
  language?: ProgrammingLanguage;
  systemPrompt?: string;
  onStream?: (chunk: string) => void;
}

/**
 * Abstract AI provider interface
 */
export interface AIProviderAdapter {
  readonly name: AIProvider;
  complete(options: AICompletionOptions): Promise<string>;
  streamComplete(options: AICompletionOptions): AsyncIterable<string>;
}

/**
 * Unified AI Copilot that routes to configured provider
 */
export class AICopilot {
  private config: AIConfig;
  private backendUrl: string;

  constructor(config: AIConfig) {
    this.config = config;
    this.backendUrl = config.backendUrl;
  }

  getProvider(): AIProvider {
    return this.config.provider;
  }

  isConfigured(): boolean {
    return this.config.provider !== 'none' && this.backendUrl.startsWith('http');
  }

  /**
   * Generate code completion from a prompt
   */
  async complete(options: AICompletionOptions): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error('AI provider not configured');
    }

    const response = await fetch(`${this.backendUrl}/ai/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: this.config.provider,
        model: this.config.model,
        temperature: this.config.temperature,
        messages: this.buildMessages(options),
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`AI request failed: ${response.status} ${error}`);
    }

    const data = await response.json();
    return data.content ?? data.response ?? data.text ?? '';
  }

  /**
   * Stream a code completion
   */
  async *streamComplete(options: AICompletionOptions): AsyncIterable<string> {
    if (!this.isConfigured()) {
      throw new Error('AI provider not configured');
    }

    const response = await fetch(`${this.backendUrl}/ai/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: this.config.provider,
        model: this.config.model,
        temperature: this.config.temperature,
        messages: this.buildMessages(options),
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`AI request failed: ${response.status} ${error}`);
    }

    if (!response.body) {
      throw new Error('No response body from AI stream');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;
        if (trimmed.startsWith('data: ')) {
          try {
            const json = JSON.parse(trimmed.slice(6));
            const chunk = json.content ?? json.delta ?? json.text ?? '';
            if (chunk) {
              options.onStream?.(chunk);
              yield chunk;
            }
          } catch {
            // Non-JSON line, skip
          }
        }
      }
    }
  }

  /**
   * Generate a code explanation
   */
  async explainCode(code: string, language: ProgrammingLanguage): Promise<string> {
    return this.complete({
      prompt: `Explain this ${language} code clearly and concisely:\n\n${code}`,
      language,
      systemPrompt: 'You are a patient programming tutor. Explain code clearly, mentioning key concepts and patterns.',
    });
  }

  /**
   * Generate code from a voice command prompt
   */
  async generateCode(prompt: string, language: ProgrammingLanguage): Promise<string> {
    return this.complete({
      prompt,
      language,
      systemPrompt: `You are an expert ${language} developer. Generate clean, production-ready code. ` +
        'Return only the code in a markdown block, with brief comments where helpful.',
    });
  }

  /**
   * Debug/fix code
   */
  async fixCode(code: string, issue: string, language: ProgrammingLanguage): Promise<string> {
    return this.complete({
      prompt: `Fix the following ${language} code. Issue: ${issue}\n\nCode:\n${code}`,
      language,
      systemPrompt: 'You are a senior debugger. Fix the issue and explain what was wrong.',
    });
  }

  /**
   * Generate tests for code
   */
  async generateTests(code: string, language: ProgrammingLanguage): Promise<string> {
    const testFramework = this.getTestFramework(language);
    return this.complete({
      prompt: `Write comprehensive unit tests for this ${language} code using ${testFramework}:\n\n${code}`,
      language,
      systemPrompt: `You are a testing expert. Write thorough unit tests with meaningful assertions and edge cases. Use ${testFramework}.`,
    });
  }

  /**
   * Refactor code
   */
  async refactorCode(code: string, language: ProgrammingLanguage): Promise<string> {
    return this.complete({
      prompt: `Refactor this ${language} code for clarity, performance, and maintainability:\n\n${code}`,
      language,
      systemPrompt: 'You are a senior architect. Refactor the code while preserving behavior. Explain key improvements.',
    });
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<AIConfig>): void {
    this.config = { ...this.config, ...config };
  }

  private buildMessages(options: AICompletionOptions): AIChatMessage[] {
    const messages: AIChatMessage[] = [];

    if (options.systemPrompt) {
      messages.push({
        id: 'sys',
        role: 'system',
        content: options.systemPrompt,
        timestamp: Date.now(),
      });
    }

    let userContent = options.prompt;
    if (options.context) {
      userContent = `Context (selected code):\n\`\`\`\n${options.context}\n\`\`\`\n\nRequest: ${options.prompt}`;
    }

    messages.push({
      id: 'user',
      role: 'user',
      content: userContent,
      timestamp: Date.now(),
    });

    return messages;
  }

  private getTestFramework(language: ProgrammingLanguage): string {
    switch (language) {
      case 'javascript':
      case 'typescript':
        return 'Jest';
      case 'python':
        return 'pytest';
      case 'java':
        return 'JUnit 5';
      case 'cpp':
        return 'Google Test';
      case 'c':
        return 'Unity';
      default:
        return 'appropriate testing framework';
    }
  }
}

/**
 * Create an AI copilot from configuration.
 * Returns a copilot in 'none' mode if not configured.
 */
export function createAICopilot(config: AIConfig): AICopilot {
  return new AICopilot(config);
}
