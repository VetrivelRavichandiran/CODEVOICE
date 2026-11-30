# CODEVOICE

**An intelligent voice-native coding environment that transforms natural spoken instructions into structured, editable, and executable code.**

CODEVOICE is a professional, browser-based developer platform that combines hybrid speech recognition (offline Whisper + cloud providers) with AI-powered programming assistance. Speak your code, and CODEVOICE understands programming intent — not just plain text.

![Status](https://img.shields.io/badge/status-production-green)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 🌟 Features

### Speech Intelligence Engine
- **Offline recognition** — Browser-side Whisper (Transformers.js) runs entirely on-device. No audio leaves your computer.
- **Native recognition** — Web Speech API for Chrome/Edge/Safari with zero model download.
- **Cloud adapter** — Configurable backend proxy for Google Cloud Speech, AWS Transcribe, Azure, Deepgram, AssemblyAI.
- **Hybrid controller** — Switch between engines at runtime with automatic fallback.
- **Live transcription** — Real-time interim transcript display with waveform visualization.
- **Model download progress** — Clear indicators during first-time model loading.

### Voice-to-Code Intelligence
- **Intent classification** — Understands "create", "fix", "explain", "refactor", "test", "format" commands.
- **Language detection** — Automatically detects JavaScript, TypeScript, Python, Java, C, C++, HTML, CSS, SQL.
- **Terminology normalization** — Fixes common speech-to-text errors for technical vocabulary (e.g. "use state" → `useState`).
- **Context-aware generation** — Uses selected code as context for edits, fixes, and explanations.
- **User approval** — Confirmation before applying significant code changes.

### Professional Code Workspace
- **Monaco Editor** — The same editor that powers VS Code, with full syntax highlighting and IntelliSense.
- **Multi-file editing** — File explorer with create, rename, delete, and dirty-state tracking.
- **10 programming languages** — JavaScript, TypeScript, Python, Java, C, C++, HTML, CSS, SQL, plain text.
- **Voice-driven editing** — Speak commands like "create a function", "format code", "save file", "undo", "run".
- **Code diff & export** — Save and export files locally.

### AI Coding Copilot
- **Provider-independent** — OpenAI, Google Gemini, Anthropic via a secure backend proxy.
- **Streaming responses** — Real-time code generation with streaming UI.
- **Natural-language programming** — Generate, debug, refactor, document, explain, and test code.
- **No fabricated results** — Gracefully handles unavailable providers.

### Code Execution Sandbox
- **Browser-safe execution** — JavaScript via isolated eval; Python via Pyodide (WASM).
- **Timeouts & resource limits** — Prevents runaway code.
- **Output capture** — Console output and errors displayed in integrated terminal.
- **Clear status** — Execution success/failure with duration.

### Data & Security
- **Local persistence** — Projects, files, transcriptions, and settings stored in localStorage.
- **Secure API handling** — API keys never exposed in browser code; routed through backend proxy.
- **Input validation** — All user input validated before processing.
- **Privacy-first** — Offline mode keeps all audio on-device.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CODEVOICE (Browser)                      │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │  Landing /   │  │  Dashboard   │  │   Settings       │   │
│  │  Dashboard   │  │  (Stats)     │  │   (Engine/AI)    │   │
│  └──────────────┘  └──────────────┘  └──────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              WORKSPACE (Multi-panel)                  │   │
│  │  ┌────────┐ ┌──────────────┐ ┌──────────────────┐    │   │
│  │  │ File   │ │  Monaco      │  │ Voice Studio     │    │   │
│  │  │Explorer│ │  Editor      │  │ (Mic/Waveform)   │    │   │
│  │  └────────┘ └──────────────┘  └──────────────────┘    │   │
│  │  ┌────────┐ ┌──────────────────────────────────────┐   │   │
│  │  │ AI     │ │  Terminal / Execution Output         │   │   │
│  │  │Copilot │ └──────────────────────────────────────┘   │   │
│  │  └────────┘                                            │   │
│  └──────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│  Engine Layer                                                │
│  ┌────────────────┐  ┌──────────────┐  ┌────────────────┐   │
│  │ SpeechEngine   │  │ VoiceToCode  │  │ AICopilot      │   │
│  │ (Local/Native/ │  │ (Intent/     │  │ (Provider-     │   │
│  │  Cloud/Hybrid) │  │  Language)   │  │  independent)  │   │
│  └────────────────┘  └──────────────┘  └────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│  Persistence (localStorage)                                  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  Optional Backend Proxy                      │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐   │
│  │ Cloud STT  │  │ AI Complet.│  │ Code Execution API   │   │
│  │ (keys here)│  │ (keys here)│  │ (sandboxed server)   │   │
│  └────────────┘  └────────────┘  └──────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ and npm
- A modern browser (Chrome/Edge recommended for best speech support)
- (Optional) API keys for AI providers (OpenAI, Gemini, Anthropic) and/or cloud speech (Google, Deepgram)

### Installation

```bash
# Clone or navigate to the project
cd codesvoice

# Install frontend dependencies
npm install

# Install backend dependencies
cd server && npm install && cd ..
```

### Running the App

CODEVOICE has two parts: the **frontend** (React app) and the **backend proxy** (Node/Express server that holds API keys securely).

```bash
# Terminal 1: Start the backend proxy
cd server
cp .env.example .env   # then fill in your API keys
npm start

# Terminal 2: Start the frontend dev server
npm run dev
```

Open http://localhost:5173 in your browser. The frontend talks to the backend at `http://localhost:8787` by default.

> **No API keys?** The app still works fully for local speech recognition (Whisper), native speech (Web Speech API), code editing, Python execution (Pyodide), and JavaScript execution — just without AI code generation.

### Build for Production

```bash
npm run build
```

Output is in the `dist/` folder (~315KB total, ~95KB gzipped JS). Deploy to any static host (Vercel, Netlify, GitHub Pages).

### Preview Production Build

```bash
npm run preview
```

### Setting Backend URL for Production

By default the frontend points to `http://localhost:8787`. For production, set the `VITE_BACKEND_URL` environment variable when building:

```bash
VITE_BACKEND_URL=https://your-backend.example.com npm run build
```

---

## ⚙️ Configuration

### Speech Engine

Go to **Settings → Speech Engine** to configure:

| Option | Values | Description |
|--------|--------|-------------|
| Recognition Engine | Local (Whisper), Native (Web Speech), Auto | Local is private/offline; Native needs no download; Auto tries local then native |
| Language | 9 languages | English, Spanish, French, German, Japanese, Chinese, Hindi, Portuguese |
| Local Model | Tiny (~30MB), Base (~140MB), Small (~460MB) | Larger = more accurate but slower |
| Continuous | On/Off | Auto-restart after each phrase |
| VAD | On/Off | Auto-stop on silence |

**First-time local model download** requires internet. Subsequent uses are cached and work offline.

### Cloud Speech (Optional)

Configure a backend proxy endpoint for cloud recognition. The backend holds provider credentials — never enter API keys in the browser. Supported providers: **Google Cloud Speech**, **Deepgram**.

### AI Copilot

Go to **Settings → AI Coding Copilot**:

| Provider | Models |
|----------|--------|
| None | Raw transcription only |
| OpenAI | gpt-4o, gpt-4, gpt-3.5-turbo |
| Google Gemini | gemini-1.5-pro, gemini-flash |
| Anthropic | claude-3-5-sonnet, claude-3-opus |

Requests are routed through the secure backend proxy (`server/index.js`). API keys live only in the backend's environment variables — they are never exposed in client code.

---

## 🎤 Voice Commands

### System Commands
- "Start coding" / "Stop listening"
- "Create a new file"
- "Save file"
- "Undo" / "Redo"
- "Run" / "Execute"
- "Switch to [language]"

### Programming Commands
- "Create a React login component"
- "Write a Python function to calculate factorial"
- "Add JWT authentication to the backend"
- "Create a responsive navigation bar"
- "Explain the selected function"
- "Find and fix this error"
- "Convert this JavaScript function into TypeScript"
- "Generate unit tests for this component"

Supported languages: Python, JavaScript, TypeScript, Java, C, C++, HTML, CSS, SQL.

---

## 📁 Project Structure

```
codesvoice/
├── index.html                 # Entry HTML
├── package.json
├── vite.config.ts             # Vite configuration
├── vitest.config.ts           # Test configuration
├── tsconfig.json
├── public/
│   └── favicon.svg
├── src/
│   ├── main.tsx               # React entry
│   ├── App.tsx                # View router
│   ├── types/
│   │   └── index.ts           # TypeScript type definitions
│   ├── styles/
│   │   └── global.css         # Design system & utilities
│   ├── store/
│   │   └── appStore.ts        # Zustand state management
│   ├── engine/
│   │   ├── SpeechEngine.ts    # Hybrid speech recognition controller (local/native/auto/cloud + VAD)
│   │   ├── CloudSpeechAdapter.ts  # Cloud STT adapter
│   │   ├── VoiceToCode.ts     # Intent classification & code generation
│   │   └── AICopilot.ts       # AI provider abstraction
│   └── screens/
│       ├── LandingPage.tsx    # Hero / entry
│       ├── Dashboard.tsx      # Projects & stats
│       ├── Workspace.tsx      # Code editor + voice + AI + terminal
│       └── Settings.tsx       # Engine & AI configuration
└── server/
    ├── index.js               # Express backend proxy (AI + speech)
    ├── package.json
    └── .env.example           # Backend env template
```

---

## 🔒 Security & Privacy

- **Offline-first**: Local Whisper keeps all audio on-device.
- **No API keys in browser**: Cloud providers and AI routing go through the backend proxy; keys live only server-side.
- **Sandboxed execution**: 
  - JavaScript runs in an **iframe with `sandbox="allow-scripts"`** — isolated from the parent page's DOM, localStorage, and network.
  - Python runs in **Pyodide (WASM)** with timeouts and resource limits.
- **Local storage only**: Projects, files, and settings persist in `localStorage` (5–10 MB limit). Use **Export Project** to back up.
- **HTTPS required**: Microphone access requires a secure context (HTTPS or localhost).

---

## 🧪 Testing

```bash
npm test
```

Run the Vitest test suite. Tests cover voice-to-code parsing, language detection, and intent classification.

---

## 📦 Deployment

### Vercel
```bash
npm run build
# Upload dist/ to Vercel, or connect your repo
```

### Environment Variables (Backend Proxy)
```env
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...
ANTHROPIC_API_KEY=...
CORS_ORIGIN=https://your-codesvoice-app.vercel.app
```

### Browser Microphone Requirements
- HTTPS or localhost (mic permission)
- User gesture to start (tap the mic button)
- Chrome/Edge for native Web Speech API; any modern browser for local Whisper

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript 5.7, Vite 6 |
| Editor | Monaco Editor |
| Speech (Local) | Transformers.js (Whisper tiny/base/small) |
| Speech (Native) | Web Speech API |
| Speech (Cloud) | Google Cloud Speech, Deepgram (via backend proxy) |
| State | Zustand |
| Styling | Custom CSS design system |
| Execution | Pyodide (Python WASM), sandboxed iframe (JS) |
| AI | OpenAI / Gemini / Anthropic (via backend proxy) |
| Backend | Node.js, Express, CORS, Multer |

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🙏 Attribution

CODEVOICE builds on concepts from open-source speech and coding projects:
- **JSVoice** — Voice command library architecture (MIT)
- **Client-Side Speech AI** — Streaming Whisper patterns (Apache 2.0)
- **Monaco Editor** — Code editor (MIT)
- **Transformers.js** — Browser ML inference (Apache 2.0)
- **Pyodide** — Python in the browser (BSD 3-Clause)

---

## 📞 Support

For issues, feature requests, or contributions, please open a GitHub issue.

---

*CODEVOICE — Speak your code.*
