/**
 * CODEVOICE Backend Server
 *
 * Provides secure proxy endpoints for:
 * - AI code generation (OpenAI, Gemini, Anthropic) with streaming support
 * - Cloud speech recognition (Google, AWS, Azure, Deepgram, AssemblyAI)
 * - Code execution sandbox (optional remote execution)
 *
 * API keys are stored server-side only (environment variables), never exposed to the browser.
 */

import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8787;

// --- Middleware ---
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// Multer for audio file uploads
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

// --- Health check ---
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'codesvoice-backend', timestamp: new Date().toISOString() });
});

// --- AI Code Generation Proxy ---
// Routes: POST /ai/complete
// Body: { provider, model, temperature, messages, stream }
app.post('/ai/complete', async (req, res) => {
  const { provider, model, temperature, messages, stream } = req.body;

  if (!provider || !messages) {
    return res.status(400).json({ error: 'provider and messages are required' });
  }

  const apiKey = getApiKey(provider);
  if (!apiKey) {
    return res.status(401).json({
      error: `AI provider "${provider}" is not configured. Set ${provider.toUpperCase()}_API_KEY environment variable.`,
    });
  }

  try {
    if (provider === 'openai') {
      await handleOpenAI(req, res, apiKey, model, temperature, messages, stream);
    } else if (provider === 'gemini') {
      await handleGemini(req, res, apiKey, model, temperature, messages, stream);
    } else if (provider === 'anthropic') {
      await handleAnthropic(req, res, apiKey, model, temperature, messages, stream);
    } else {
      res.status(400).json({ error: `Unsupported provider: ${provider}` });
    }
  } catch (error) {
    console.error('AI proxy error:', error);
    if (!res.headersSent) {
      res.status(502).json({
        error: `Upstream AI request failed: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  }
});

// --- Cloud Speech Recognition Proxy ---
// Routes: POST /speech/recognize
// Body (multipart): audio (file), language, provider
app.post('/speech/recognize', upload.single('audio'), async (req, res) => {
  const provider = req.body.provider || 'google';
  const language = req.body.language || 'en-US';

  if (!req.file) {
    return res.status(400).json({ error: 'No audio file provided' });
  }

  const apiKey = getApiKey(provider);
  if (!apiKey) {
    return res.status(401).json({
      error: `Cloud provider "${provider}" is not configured. Set ${provider.toUpperCase()}_API_KEY environment variable.`,
    });
  }

  try {
    if (provider === 'google') {
      const result = await recognizeGoogle(req.file, language, apiKey);
      res.json(result);
    } else if (provider === 'deepgram') {
      const result = await recognizeDeepgram(req.file, language, apiKey);
      res.json(result);
    } else {
      res.status(400).json({ error: `Cloud provider "${provider}" proxy not yet implemented. Use Google or Deepgram.` });
    }
  } catch (error) {
    console.error('Speech proxy error:', error);
    res.status(502).json({
      error: `Upstream speech request failed: ${error instanceof Error ? error.message : String(error)}`,
    });
  }
});

// --- Helper: Get API key ---
function getApiKey(provider) {
  const keyMap = {
    openai: process.env.OPENAI_API_KEY,
    gemini: process.env.GEMINI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    google: process.env.GOOGLE_API_KEY || process.env.GCLOUD_API_KEY,
    deepgram: process.env.DEEPGRAM_API_KEY,
    aws: process.env.AWS_ACCESS_KEY_ID,
    azure: process.env.AZURE_API_KEY,
    assemblyai: process.env.ASSEMBLYAI_API_KEY,
  };
  return keyMap[provider] || null;
}

// --- OpenAI Handler ---
async function handleOpenAI(req, res, apiKey, model, temperature, messages, stream) {
  const url = 'https://api.openai.com/v1/chat/completions';
  const body = {
    model: model || 'gpt-4o',
    messages,
    temperature: temperature ?? 0.3,
    stream: !!stream,
  };

  const fetchOpts = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  };

  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const response = await fetch(url, fetchOpts);
    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).end(errText);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('data: ')) {
          const data = trimmed.slice(6);
          if (data === '[DONE]') {
            res.write('data: [DONE]\n\n');
            continue;
          }
          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta?.content ?? '';
            if (delta) {
              res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
            }
          } catch {
            // skip malformed lines
          }
        }
      }
    }
    res.end();
  } else {
    const response = await fetch(url, fetchOpts);
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(data);
    }
    res.json({
      content: data.choices?.[0]?.message?.content ?? '',
      usage: data.usage,
    });
  }
}

// --- Gemini Handler ---
async function handleGemini(req, res, apiKey, model, temperature, messages, stream) {
  const geminiModel = model || 'gemini-1.5-pro';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${apiKey}`;

  // Convert OpenAI-style messages to Gemini format
  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  // Add system prompt as first user message if present
  const systemMsg = messages.find((m) => m.role === 'system');
  if (systemMsg) {
    contents.unshift({
      role: 'user',
      parts: [{ text: `[System instructions]: ${systemMsg.content}\n\n` }],
    });
  }

  const body = {
    contents,
    generationConfig: {
      temperature: temperature ?? 0.3,
      maxOutputTokens: 8192,
    },
  };

  const fetchOpts = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };

  if (stream) {
    const streamUrl = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:streamGenerateContent?alt=sse&key=${apiKey}`;
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const response = await fetch(streamUrl, fetchOpts);
    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).end(errText);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('data: ')) {
          try {
            const json = JSON.parse(trimmed.slice(6));
            const text = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
            if (text) {
              res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
            }
          } catch {
            // skip
          }
        }
      }
    }
    res.end();
  } else {
    const response = await fetch(url, fetchOpts);
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(data);
    }
    res.json({
      content: data.candidates?.[0]?.content?.parts?.[0]?.text ?? '',
    });
  }
}

// --- Anthropic Handler ---
async function handleAnthropic(req, res, apiKey, model, temperature, messages, stream) {
  const anthropicModel = model || 'claude-3-5-sonnet-20241022';
  const url = 'https://api.anthropic.com/v1/messages';

  // Separate system and conversation messages
  const systemMsg = messages.find((m) => m.role === 'system');
  const conversation = messages.filter((m) => m.role !== 'system');

  const body = {
    model: anthropicModel,
    max_tokens: 8192,
    temperature: temperature ?? 0.3,
    system: systemMsg?.content,
    messages: conversation,
    stream: !!stream,
  };

  const fetchOpts = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
  };

  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const response = await fetch(url, fetchOpts);
    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).end(errText);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('data: ')) {
          try {
            const json = JSON.parse(trimmed.slice(6));
            if (json.type === 'content_block_delta') {
              const text = json.delta?.text ?? '';
              if (text) {
                res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
              }
            }
          } catch {
            // skip
          }
        }
      }
    }
    res.end();
  } else {
    const response = await fetch(url, fetchOpts);
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(data);
    }
    res.json({
      content: data.content?.[0]?.text ?? '',
    });
  }
}

// --- Google Cloud Speech Handler ---
async function recognizeGoogle(audioBuffer, language, apiKey) {
  const url = `https://speech.googleapis.com/v1/speech:recognize?key=${apiKey}`;

  // Convert buffer to base64
  const audioContent = audioBuffer.toString('base64');

  const body = {
    config: {
      encoding: 'LINEAR16',
      sampleRateHertz: 16000,
      languageCode: language,
      enableAutomaticPunctuation: true,
    },
    audio: { content: audioContent },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || 'Google Speech recognition failed');
  }

  const results = data.results || [];
  const text = results.map((r) => r.alternatives?.[0]?.transcript || '').join(' ').trim();
  const confidence = results[0]?.alternatives?.[0]?.confidence ?? 1.0;

  return { transcript: text, confidence };
}

// --- Deepgram Speech Handler ---
async function recognizeDeepgram(audioBuffer, language, apiKey) {
  const url = 'https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Token ${apiKey}`,
      'Content-Type': 'audio/wav',
    },
    body: audioBuffer,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Deepgram speech recognition failed');
  }

  const text = data.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
  const confidence = data.results?.channels?.[0]?.alternatives?.[0]?.confidence ?? 1.0;

  return { transcript: text, confidence };
}

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`CODEVOICE backend running on http://localhost:${PORT}`);
  console.log('Endpoints:');
  console.log('  GET  /health');
  console.log('  POST /ai/complete');
  console.log('  POST /speech/recognize');
});
