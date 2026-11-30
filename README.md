 <div align="center">

# 🎙️ CODEVOICE

### SPEAK. CREATE. COMPILE.

**The Voice-Native AI Development Environment**

Turn natural speech into structured code, intelligent edits, and executable programs — without depending on a traditional keyboard-first workflow.

<br/>

[![Production](https://img.shields.io/badge/Status-Production-00C853?style=for-the-badge&logo=vercel&logoColor=white)]()
[![MIT License](https://img.shields.io/badge/License-MIT-2962FF?style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

<br/>

**VOICE-FIRST · AI-POWERED · PRIVACY-CONSCIOUS · MULTI-LANGUAGE**

<br/>

[🚀 Getting Started](#-getting-started) ·
[✨ Features](#-core-capabilities) ·
[🏗️ Architecture](#️-system-architecture) ·
[🎤 Voice Commands](#-voice-command-experience) ·
[🔒 Security](#-security--privacy) ·
[🤝 Contributing](#-contributing)

</div>

---

## 🌌 Rethinking How Developers Write Code

Traditional development environments are built around keyboards, mouse clicks, and manual navigation.

**CODEVOICE introduces another way to build software: speak your intentions, let AI understand the programming context, and transform your instructions into code.**

CODEVOICE is a browser-based, voice-native coding platform that combines hybrid speech recognition, natural-language programming intelligence, AI-powered assistance, and a professional code workspace into one unified development environment.

Instead of manually writing every instruction, developers can express what they want to build, modify, debug, or understand through natural speech.

### The core idea

> Don't just transcribe what developers say. Understand what developers want to build.

<details>
<summary><strong>Why CODEVOICE?</strong></summary>

- Reduce repetitive keyboard-driven interactions.
- Make programming workflows more accessible.
- Translate natural-language instructions into programming actions.
- Support developers through AI-assisted code generation and debugging.
- Bring speech recognition, code editing, and execution into one environment.

</details>

---

## ✨ Core Capabilities

### 01. 🎙️ Hybrid Speech Intelligence

A flexible speech recognition architecture designed to support multiple recognition approaches.

| Capability | Description |
|---|---|
| Local Whisper | Browser-based speech recognition using Transformers.js |
| Native Speech | Web Speech API integration |
| Cloud Speech | Configurable backend integration for cloud providers |
| Hybrid Controller | Runtime engine selection and automatic fallback |
| Voice Activity Detection | Silence detection and configurable auto-stop |
| Live Transcription | Real-time transcript updates and waveform visualization |

**Design philosophy:** Give developers flexibility between local processing, native browser capabilities, and cloud-assisted recognition.

### 02. 🧠 Voice-to-Code Intelligence

CODEVOICE goes beyond ordinary speech-to-text.

It interprets programming intent and converts natural-language instructions into structured development actions.

| Intelligence | Function |
|---|---|
| Intent Classification | Detects create, edit, explain, debug, refactor, test and format commands |
| Language Detection | Identifies the intended programming language |
| Terminology Normalization | Corrects technical transcription errors such as `use state` → `useState` |
| Context Awareness | Uses selected code as context for modifications and explanations |
| Command Interpretation | Converts spoken instructions into actionable programming requests |

### 03. 🤖 AI Coding Copilot

An integrated AI assistant designed to support the software development lifecycle.

- Generate code from natural-language instructions.
- Explain complex programming logic.
- Identify and resolve coding errors.
- Refactor existing implementations.
- Generate documentation and comments.
- Create unit tests.
- Stream AI-generated responses directly into the workspace.

**Provider-independent architecture:** Supports configurable AI integrations through a backend proxy, including OpenAI, Google Gemini, and Anthropic.

### 04. 💻 Professional Coding Workspace

A browser-based development environment with an integrated editor and project management experience.

| Feature | Capability |
|---|---|
| Monaco Editor | VS Code-powered editing experience |
| Syntax Highlighting | Language-aware code presentation |
| Multi-File Workspace | Create, rename, delete and manage files |
| Voice-Driven Editing | Perform common editor actions through speech |
| Project Management | Organize development projects |
| Import / Export | Export projects and restore JSON backups |
| Integrated Terminal | View execution output and errors |

**Supported languages:** JavaScript, TypeScript, Python, Java, C, C++, HTML, CSS and SQL, alongside plain text.

### 05. ⚡ Browser-Based Code Execution

Write, execute, and inspect code without leaving CODEVOICE.

| Execution Environment | Technology |
|---|---|
| JavaScript | Sandboxed iframe |
| Python | Pyodide WebAssembly |
| Execution Control | Configurable timeouts |
| Output Management | Integrated terminal and error display |

### 06. 🌍 Accessibility & Developer Experience

CODEVOICE explores a more inclusive approach to programming.

- Voice-first interaction model.
- Reduced dependence on keyboard input.
- Natural-language programming instructions.
- Multiple speech recognition approaches.
- Browser-based development workflow.

---

## 🔄 How CODEVOICE Works

The platform follows a simple voice-to-execution workflow.

```mermaid
flowchart TD
    A["🎤 Developer Speaks"] --> B["Speech Recognition Engine"]
    B --> C["Live Transcription"]
    C --> D["Voice-to-Code Intelligence"]
    D --> E["Intent & Language Detection"]
    E --> F["AI Coding Copilot"]
    F --> G["Structured Code Generation"]
    G --> H["Monaco Code Editor"]
    H --> I["Code Execution"]
    I --> J["Terminal Output & Results"]

    style A fill:#2563eb,color:#fff
    style F fill:#7c3aed,color:#fff
    style J fill:#059669,color:#fff
```

### Example interaction

**Developer says:**

> "Create a Python function to calculate the factorial of a number."

**CODEVOICE processes:**

1. Recognizes the spoken instruction.
2. Converts speech into text.
3. Identifies the programming intent as code generation.
4. Detects Python as the target language.
5. Sends a structured request to the configured AI provider.
6. Streams the generated implementation into the editor.
7. Allows the developer to edit and execute the result.

**The result:** A natural-language instruction becomes an editable and executable programming workflow.

---

## 🏗️ System Architecture

CODEVOICE uses a modular architecture that separates the browser experience, intelligence engines, application state, and backend integrations.

```text
                    CODEVOICE PLATFORM
                           |
          +----------------+----------------+
          |                                 |
     FRONTEND                         BACKEND PROXY
     React + Vite                     Node.js + Express
          |                                 |
   +------+------+                    +-----+------+
   |      |      |                    |            |
 Landing Dashboard Workspace       AI Router   Speech Router
                  |                    |            |
       +----------+---------+       AI Providers  Cloud STT
       |          |         |       OpenAI        Google
    Speech     Voice-to-   Monaco   Gemini        Deepgram
    Engine     Code        Editor   Anthropic
       |          |
       +----------+
            |
      State Management
          Zustand
            |
      Local Persistence
        localStorage
            |
      Code Execution
       /          \
 JavaScript      Python
 iframe          Pyodide
```

### Architecture principles

- **Modularity:** Independent engines for speech, AI, and programming logic.
- **Extensibility:** Provider-independent integration architecture.
- **Separation of concerns:** Frontend responsibilities remain separate from backend integrations.
- **Maintainability:** TypeScript-based application structure.
- **Security-conscious design:** Sensitive provider credentials remain on the server side.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript 5.7 |
| Build Tool | Vite 6 |
| Code Editor | Monaco Editor |
| Speech Recognition | Transformers.js, Whisper, Web Speech API |
| Voice Intelligence | Custom Voice-to-Code Engine |
| AI Integration | OpenAI, Gemini, Anthropic |
| State Management | Zustand |
| Python Runtime | Pyodide |
| JavaScript Runtime | Sandboxed iframe |
| Backend | Node.js, Express |
| API Integration | REST, streaming responses |
| Testing | Vitest, jsdom |

---

## 📦 Getting Started

### Prerequisites

- Node.js 20 or later.
- npm.
- Chrome or Microsoft Edge recommended.
- Microphone access.
- Optional AI provider API keys.
- HTTPS or localhost for microphone permissions.

### 1. Clone the Repository

```bash
git clone https://github.com/VetrivelRavichandiran/CODEVOICE.git

cd CODEVOICE
```

### 2. Install Dependencies

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd server
npm install

cd ..
```

### 3. Configure the Backend

```bash
cd server

cp .env.example .env
```

Add the required API credentials to your `.env` file.

```env
# AI Providers
OPENAI_API_KEY=
GEMINI_API_KEY=
ANTHROPIC_API_KEY=

# Cloud Speech Providers
GOOGLE_API_KEY=
DEEPGRAM_API_KEY=

# Backend Configuration
PORT=8787

# Frontend Origin
CORS_ORIGIN=http://localhost:5173
```

### 4. Launch the Backend

Open a terminal:

```bash
cd server
npm start
```

### 5. Launch the Frontend

Open another terminal:

```bash
npm run dev
```

### 6. Access CODEVOICE

Open:

```text
http://localhost:5173
```

You are ready to start coding with your voice.

### No AI API keys?

CODEVOICE can still provide its locally available functionality, including supported speech recognition, code editing, project management, and browser-based execution.

AI-powered generation and cloud integrations require their respective configurations.

---

## ⚙️ Configuration

### Speech Engine Settings

Navigate to **Settings → Speech Engine**.

| Setting | Options |
|---|---|
| Recognition Engine | Local Whisper / Native / Auto |
| Language | Configured supported languages |
| Whisper Model | Tiny / Base / Small |
| Continuous Recognition | On / Off |
| Voice Activity Detection | On / Off |

### AI Copilot Settings

Navigate to **Settings → AI Coding Copilot**.

| Provider | Integration |
|---|---|
| None | Transcription without AI generation |
| OpenAI | Configured OpenAI models |
| Google Gemini | Configured Gemini models |
| Anthropic | Configured Claude models |

Available models depend on provider access and backend configuration.

---

## 🎤 Voice Command Experience

CODEVOICE is designed to support natural programming instructions alongside workspace commands.

### Workspace Commands

| Spoken Command | Intended Action |
|---|---|
| "Start coding" | Start voice interaction |
| "Stop listening" | Stop speech recognition |
| "Create a new file" | Create a workspace file |
| "Save file" | Save the current file |
| "Undo" | Undo an editing action |
| "Redo" | Redo an editing action |
| "Run" | Execute the current code |
| "Format code" | Format the code |
| "Switch to Python" | Change the programming language |

### AI Programming Commands

| Spoken Instruction | Intended Operation |
|---|---|
| "Create a React login component" | Generate a React component |
| "Write a Python factorial function" | Generate Python code |
| "Add JWT authentication" | Implement an authentication feature |
| "Explain the selected function" | Explain existing code |
| "Find and fix this error" | Debug selected code |
| "Generate unit tests" | Create test cases |

*Actual command availability depends on the configured implementation and supported integrations.*

---

## 🔒 Security & Privacy

Security and privacy are important considerations in CODEVOICE's architecture.

### Local Processing

- Browser-based Whisper inference can process audio locally.
- Local recognition avoids sending audio to an external speech provider when that mode is used.

### Backend Credential Protection

- AI and cloud speech integrations use a backend proxy.
- Provider credentials are configured through server-side environment variables.
- API keys should never be embedded in frontend source code.

### Code Execution Isolation

- JavaScript execution uses a sandboxed iframe.
- Python execution uses Pyodide WebAssembly.
- Execution timeouts help control long-running programs.

### Data Persistence

- Projects, files, and settings use browser local storage.
- Project export provides a way to create backups.

**Important:** Browser-side sandboxing and local processing should not be interpreted as a guarantee of complete isolation or zero data transmission. Actual privacy depends on the selected recognition engine, AI provider, and implementation.

---

## 🧪 Testing & Quality

CODEVOICE uses Vitest and jsdom for frontend logic testing.

```bash
npm test
```

The existing test suite covers:

- Voice-to-code parsing.
- Programming language detection.
- Intent classification.
- Technical terminology normalization.

**Current documented test coverage:** 24 tests.

---

## 📁 Project Structure

```text
CODEVOICE/
│
├── public/
│   └── favicon.svg
│
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   ├── styles/
│   │   └── global.css
│   │
│   ├── store/
│   │   └── appStore.ts
│   │
│   ├── engine/
│   │   ├── SpeechEngine.ts
│   │   ├── CloudSpeechAdapter.ts
│   │   ├── VoiceToCode.ts
│   │   └── AICopilot.ts
│   │
│   └── screens/
│       ├── LandingPage.tsx
│       ├── Dashboard.tsx
│       ├── Workspace.tsx
│       └── Settings.tsx
│
├── server/
│   ├── index.js
│   ├── package.json
│   └── .env.example
│
├── index.html
├── package.json
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.json
├── LICENSE
└── README.md
```

---

## 🚀 Production Build & Deployment

### Build the Frontend

```bash
npm run build
```

The production-ready frontend is generated inside:

```text
dist/
```

### Configure the Production Backend

Set the backend URL before building:

```env
VITE_BACKEND_URL=https://your-backend.example.com
```

### Deployment Architecture

| Component | Deployment |
|---|---|
| Frontend | Vercel / Netlify / Static Hosting |
| Backend | Render / Node.js Hosting |
| AI Services | Configured external providers |

**Deployment note:** The frontend and backend must be deployed and configured separately when using backend-dependent AI or cloud speech features. Configure production CORS origins and environment variables before deployment.

---

## 🗺️ Project Vision

CODEVOICE aims to explore the next evolution of developer interaction.

The long-term direction is to make programming environments more conversational, accessible, and intelligent.

Potential future directions include:

- More advanced natural-language code navigation.
- Expanded multilingual speech support.
- Improved programming terminology recognition.
- Deeper AI-assisted debugging workflows.
- Enhanced voice-controlled project management.
- More intelligent context-aware editing.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/AmazingFeature
```

3. Commit your changes.

```bash
git commit -m "Add AmazingFeature"
```

4. Push your branch.

```bash
git push origin feature/AmazingFeature
```

5. Open a Pull Request.

### Development Guidelines

- Follow the existing TypeScript conventions.
- Write tests for new engine functionality.
- Keep backend interfaces consistent.
- Document new voice commands.
- Prioritize maintainability, accessibility, and security.

---

## 📄 License

CODEVOICE is distributed under the **MIT License**.

See the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

Built with the support of these outstanding open-source technologies:

- [React](https://react.dev/) — UI development.
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) — Code editing.
- [Transformers.js](https://huggingface.co/docs/transformers.js) — Browser-based machine learning.
- [Pyodide](https://pyodide.org/) — Python WebAssembly runtime.
- [Zustand](https://github.com/pmndrs/zustand) — State management.
- [Vite](https://vite.dev/) — Frontend tooling.

---

<div align="center">

# 🎙️ CODEVOICE

### The future of coding doesn't have to be typed.

**Speak your idea. Shape your logic. Build your software.**

<br/>

[![GitHub Stars](https://img.shields.io/github/stars/VetrivelRavichandiran/CODEVOICE?style=social)](https://github.com/VetrivelRavichandiran/CODEVOICE/stargazers)

**Designed and developed with ❤️ by [Vetrivel Ravichandiran](https://github.com/VetrivelRavichandiran)**

*Making software development more conversational, intelligent, and accessible.*

</div>
