# Local GPT: Private Ollama + Gemma 3 Chat Interface

A sleek, premium, dark-mode web application for chatting with local LLMs. Built using **Next.js 16 (App Router)**, **Tailwind CSS v4**, and **TypeScript**, this interface connects to your local **Ollama** instance to provide a fully private, localized ChatGPT-like experience.

No external APIs, no data leaks, 100% offline.

---

## 🌟 Key Features

*   🔄 **Real-Time Token Streaming:** Fluid, token-by-token character streaming powered by Ollama's stream endpoints.
*   📋 **Markdown & Code Rendering:** Beautiful visual formatting for headers, bold text, bullet points, blockquotes, and dedicated code blocks with a single-click **Copy Code** button.
*   🎛️ **Inference Parameters Panel:** Fine-tune model parameters dynamically per session:
    *   *Temperature:* Adjust output determinism vs. creativity.
    *   *Top-P & Top-K:* Control sampling nucleus and limits.
    *   *System Instructions:* Quickly load presets (Software Engineer, Copywriter, Explainer) or inject your own custom system instructions.
*   💾 **Local Conversation History:** Automatically saves chats in your browser's `localStorage` so your threads are persisted locally without databases.
*   📱 **Responsive Glassmorphism UI:** Desktop-first panel structure with a collapsible mobile navigation drawer.
*   🛡️ **CORS Bypass Proxy:** Bypasses browser CORS blocks by routing requests through Next.js server route proxies.

---

## 🛠️ Prerequisites

To run this application, you need to have **Node.js** and **Ollama** installed on your system.

1.  **Download Ollama:** Download and install Ollama from [ollama.com](https://ollama.com).
2.  **Pull Gemma 3 Model:** Open your terminal and run the following command to download the Gemma 3 model:
    ```bash
    ollama pull gemma3:4b
    ```
    *(Alternatively, you can pull any other model from Ollama, such as `llama3`, `mistral`, or `phi4`)*
3.  **Run Ollama:** Make sure the Ollama daemon is running locally (usually starts automatically on port `11434`).

---

## 🚀 Getting Started

### 1. Install Dependencies
Clone this repository to your local machine, open the folder, and run:
```bash
npm install
```

### 2. Run the Development Server
Start the local server:
```bash
npm run dev
```

### 3. Open the Web App
Open your browser and navigate to:
```text
http://localhost:3000
```
*(If port 3000 is occupied, Next.js will automatically fall back to `http://localhost:3001`)*

---

## 🏗️ Architecture & Data Flow

```text
[ Browser Client ]  <--->  [ Next.js API Proxy ]  <--->  [ Local Ollama Daemon ]
 (localStorage)               (/api/chat route)             (localhost:11434)
```

1.  **Model Discovery:** On mount, the client calls `/api/models` which proxies to Ollama's `/api/tags` endpoint, verifying if the service is online and returning downloaded models.
2.  **Streaming Proxy:** Sent messages are POSTed to `/api/chat`. The Next.js Route Handler forwards the body to Ollama with `stream: true`, parsing and piping incoming bytes to the client using a standard `ReadableStream`.
3.  **Local Cache:** Message threads and parameter states are stored in browser-level `localStorage`, ensuring complete offline functionality and zero database setup.

---

## 📂 Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts        # Streaming completions proxy
│   │   └── models/route.ts      # Model list discovery proxy
│   ├── globals.css              # Tailwind v4 theme variables
│   ├── layout.tsx               # Root wrapper with font loading
│   └── page.tsx                 # Core UI coordinator & state machine
├── components/
│   ├── ChatFeed.tsx             # Scrollable chat window & splash
│   ├── ChatInput.tsx            # Form text input & stream cancel
│   ├── MarkdownRenderer.tsx     # Custom regex-based markdown parser
│   ├── MessageBubble.tsx        # Avatar bubbles and layouts
│   ├── ModelSelector.tsx        # Dropdown and model tags refresher
│   └── ParameterPanel.tsx       # Parameters, sliders, and prompt presets
└── types/
    └── index.ts                 # TypeScript type interfaces
```

---

## 🔒 Privacy & Safety
This application does not collect analytics or send data to external third-party servers. All inference is processed directly on your CPU/GPU by Ollama, making it completely private and secure for handling sensitive data.
