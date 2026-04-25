# 🌸 Baba Vihaan — AI Spiritual Companion

An interactive web app featuring **Baba Vihaan**, a 10-year-old girl who offers gentle, warm spiritual guidance. Talk to her by text or voice, watch her 3D avatar respond with lip-sync animations, and hear her speak through AI-generated audio.

**Live:** [baba-vihaan-app.pages.dev](https://baba-vihaan-app.pages.dev)

---

## ✨ Features

- **3D Avatar** — Procedural React Three Fiber avatar (bald head, saffron robes, tilak, mala beads)
- **Idle Animations** — Breathing, blinking, gentle head bob
- **Lip Sync** — Mouth movement driven by real-time audio amplitude
- **Greeting** — Auto-speaks a welcome message on first load
- **Text Chat** — Responsive desktop panel + mobile slide-up sheet
- **Voice Input** — Microphone via Web Speech API
- **AI Responses** — Cloudflare Workers AI (Llama 3.1 8B Instruct)
- **Text-to-Speech** — Workers AI TTS (`@cf/myshell-ai/melotts`) with browser fallback
- **Fully Cloudflare** — Frontend on Pages, AI backend on Workers

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS 3 |
| 3D Rendering | React Three Fiber, Three.js, @react-three/drei |
| AI Backend | Cloudflare Workers (Hono-style fetch handler) |
| LLM | `@cf/meta/llama-3.1-8b-instruct` |
| TTS | `@cf/myshell-ai/melotts` + Browser Speech API fallback |
| Runtime | Bun |
| Hosting | Cloudflare Pages (frontend) + Cloudflare Workers (API) |

---

## 📁 Project Structure

```
mock-vihaan/
├── frontend/                      # React + Vite app
│   ├── src/
│   │   ├── App.tsx                # Root component — layout, state, chat logic
│   │   ├── main.tsx               # Entry point
│   │   ├── index.css              # Global styles + Tailwind
│   │   ├── components/
│   │   │   ├── Avatar.tsx         # 3D avatar (React Three Fiber)
│   │   │   ├── Chat.tsx           # Message list component
│   │   │   ├── MicInput.tsx       # Voice input button
│   │   │   └── AudioPlayer.tsx    # TTS playback + amplitude analysis
│   │   └── lib/
│   │       ├── chat.ts            # Calls the AI worker API
│   │       ├── audio.ts           # Web Audio utilities + WAV wrapping
│   │       └── speech.ts          # Web Speech API wrapper
│   ├── public/
│   │   └── avatar-face.png
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── package.json
│
└── worker/                        # Cloudflare AI Worker
    ├── src/
    │   └── index.ts               # Chat + TTS endpoints, CORS, Baba Vihaan persona
    ├── wrangler.jsonc             # Worker config with AI binding
    └── package.json
```

---

## 🚀 Local Development

### Prerequisites

- [Bun](https://bun.sh) — `curl -fsSL https://bun.sh/install | bash`
- Cloudflare account with Workers AI enabled
- Logged into Wrangler — `bunx wrangler login`

### 1. Start the AI Worker

```bash
cd worker
bun install
bunx wrangler dev --remote
```

> `--remote` is required — Workers AI only runs on Cloudflare's infrastructure.

Worker runs at `http://localhost:8787`

### 2. Configure Frontend Environment

Create `frontend/.env.local`:

```env
VITE_WORKER_URL=http://localhost:8787
```

### 3. Start the Frontend

```bash
cd frontend
bun install
bun run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## ☁️ Deployment

### Deploy AI Worker

```bash
cd worker
bunx wrangler deploy
```

Deploys to `https://baba-vihaan-worker.<your-subdomain>.workers.dev`

### Deploy Frontend to Cloudflare Pages

```bash
cd frontend
bun run build
bunx wrangler pages deploy dist --project-name baba-vihaan-app --branch main
```

> On first deploy, create the Pages project:
> ```bash
> bunx wrangler pages project create baba-vihaan-app --production-branch main
> ```

---

## 📡 API Reference

### `POST /api/chat`

**Request:**
```json
{
  "message": "What is true happiness?",
  "history": [
    { "role": "user", "content": "Hello!" },
    { "role": "assistant", "content": "Namaste! 🌸 I'm Baba Vihaan." }
  ]
}
```

**Response:**
```json
{
  "text": "Happiness is like a butterfly, dear! 🦋 When you chase it, it flies away...",
  "audio": "<base64-encoded-wav | empty string>"
}
```

---

## 🎨 Avatar Design

Fully procedural — zero external GLB/GLTF files. Built with Three.js primitives:

| Feature | Detail |
|---------|--------|
| Skin | Warm Indian brown (`#C17843`) |
| Head | Bald sphere |
| Tilak | White vertical stripe on forehead |
| Robes | Saffron-orange draped geometry (`#E8701A`) |
| Mala | Torus ring of beads around neck |
| Earrings | Small gold torus rings |
| Eyes | Large dark irises with white highlights |
| Mouth | Amplitude-driven scale animation for lip sync |

---

## 🔧 Environment Variables

| Variable | Where | Description |
|----------|-------|-------------|
| `VITE_WORKER_URL` | `frontend/.env.local` | Worker URL for local dev |

> In production, the worker URL is hardcoded in `frontend/src/lib/chat.ts` and falls back to `process.env.NEXT_PUBLIC_WORKER_URL` (Vite exposes as `import.meta.env.VITE_WORKER_URL`).

---

## ⚠️ Notes

- Use **`bun`** / **`bunx`** only — no npm or yarn
- Workers AI TTS returns raw PCM; the app wraps it in a WAV header before playback
- Speech recognition requires HTTPS in production (or `localhost`)
- The worker must be deployed before the frontend in a fresh setup

---

## 📜 License

Private project.
