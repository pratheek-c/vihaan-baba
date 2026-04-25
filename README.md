# 🌸 Baba Vihaan - Interactive AI Avatar

A production-ready web application where users interact with **Baba Vihaan**, a 10-year-old cute girl who gives gentle spiritual advice in a warm, innocent, and calming tone.

## ✨ Features

- **3D Avatar** — Procedurally generated anime-style girl avatar with React Three Fiber
- **Idle Animation** — Subtle breathing, blinking, head bobbing
- **Talking Animation** — Mouth movement synced to audio amplitude
- **Greeting** — Auto-speaks on first load
- **Text Chat** — Type messages to interact
- **Voice Input** — Microphone via Web Speech API
- **AI Responses** — Cloudflare Workers AI (Llama 3.1 8B)
- **Text-to-Speech** — Workers AI TTS with browser fallback
- **Spiritual UI** — Soft purple, blue, gold theme with sparkle particles

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS |
| 3D Rendering | React Three Fiber, Three.js, @react-three/drei |
| Backend | Cloudflare Workers |
| AI | Cloudflare Workers AI (`@cf/meta/llama-3.1-8b-instruct`) |
| TTS | Cloudflare Workers AI (`@cf/microsoft/speecht5_tts`) + Browser fallback |
| Runtime | Bun |

## 📁 Project Structure

```
mock-vihaan/
├── app/
│   ├── components/
│   │   ├── Avatar.tsx          # 3D avatar with React Three Fiber
│   │   ├── Chat.tsx            # Chat message display
│   │   ├── MicInput.tsx        # Voice input button
│   │   └── AudioPlayer.tsx     # TTS playback + amplitude analysis
│   ├── lib/
│   │   ├── chat.ts             # API communication
│   │   ├── audio.ts            # Audio playback utilities
│   │   └── speech.ts           # Speech recognition utilities
│   ├── globals.css             # Global styles
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Main application page
├── worker/
│   ├── src/
│   │   └── index.ts            # Cloudflare Worker (AI + TTS)
│   ├── package.json
│   └── wrangler.jsonc          # Worker configuration
├── public/
│   └── avatar-face.png         # Avatar face texture
├── .env.local                  # Environment variables
└── package.json
```

## 🚀 Setup & Run

### Prerequisites

- [Bun](https://bun.sh) installed (`curl -fsSL https://bun.sh/install | bash`)
- Cloudflare account with Workers AI enabled

### 1. Install Frontend Dependencies

```bash
cd mock-vihaan
bun install
```

### 2. Install Worker Dependencies

```bash
cd worker
bun install
cd ..
```

### 3. Authenticate Wrangler

```bash
bunx wrangler login
```

### 4. Start the Worker (Backend)

```bash
cd worker
bunx wrangler dev --remote
```

> ⚠️ `--remote` is required — Workers AI doesn't work with local dev

The worker runs at `http://localhost:8787`

### 5. Start the Frontend (in a new terminal)

```bash
cd mock-vihaan
bun dev
```

Open [http://localhost:3000](http://localhost:3000)

## ☁️ Cloudflare Deployment

### Deploy the Worker

```bash
cd worker
bunx wrangler deploy
```

Note the deployed URL (e.g., `https://baba-vihaan-worker.<your-subdomain>.workers.dev`)

### Update Frontend Environment

Update `.env.local`:

```env
NEXT_PUBLIC_WORKER_URL=https://baba-vihaan-worker.<your-subdomain>.workers.dev
```

### Deploy Frontend

The Next.js frontend can be deployed to Vercel, Cloudflare Pages, or any Node.js host:

```bash
bun run build
bun start
```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_WORKER_URL` | Cloudflare Worker URL | `http://localhost:8787` |

## 📡 API Reference

### POST /api/chat

**Request:**

```json
{
  "message": "Tell me about happiness",
  "history": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hello dear! 🌸" }
  ]
}
```

**Response:**

```json
{
  "text": "Happiness is like a little butterfly, dear! 🦋 When you chase it, it flies away. But when you sit quietly and enjoy the sunshine, it comes and sits on your shoulder! Isn't that magical?",
  "audio": "<base64-encoded-audio-or-null>"
}
```

## 🎨 Avatar Details

The avatar is a **procedural 3D model** built entirely from Three.js primitives:

- **Head**: Sphere with skin-toned material
- **Hair**: Clustered purple spheres (anime style)
- **Eyes**: Large anime-style with iris, pupil, and highlight
- **Mouth**: Animated via scale (amplitude-driven)
- **Blush**: Semi-transparent pink cheek spheres
- **Body**: Upper torso with clothing
- **Accessories**: Golden flower hair pin
- **Particles**: Floating gold sparkle particles

## ⚠️ Notes

- Use **bun** and **bunx** only (no npm/yarn)
- Worker requires `--remote` flag for AI inference
- Browser TTS is used as fallback if Workers AI TTS fails
- Speech recognition requires HTTPS in production (or localhost)
- The avatar is procedural — no external GLB files needed

## 📜 License

Private project.
