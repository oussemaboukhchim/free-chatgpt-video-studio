# Free ChatGPT Video Studio

Create studio-grade, **1080p animated explainer & motion-graphics videos** for **$0** using a **free ChatGPT account** (or any AI coding agent), **Remotion**, and **free AI voiceovers** (Google AI Studio Gemini TTS + unlimited Microsoft Edge TTS).

> **Clone the visual style of any reference video**, sync word-level animations to crisp AI narration, and render watermark-free 1080p MP4 videos locally on your machine.

---

## What You Get (100% Free & Open Source)

- **Reference Style Cloner (`scripts/analyze.py`)** — Drop any reference MP4 into `reference/` to extract its color palette, keyframes, and `0.1s` motion strips automatically.
- **Copy-Paste ChatGPT Free Prompts (`prompts/`)** — Ready-to-use Director Script, Style Cloner, and Remotion Scene prompts engineered for free ChatGPT accounts.
- **Gift #1 — Free AI Voiceover Engine (`scripts/tts.py`)** — Generate studio-grade narration using:
  - **Google AI Studio (`Gemini TTS`)** via your free API key in `.env`
  - **Microsoft `edge-tts`** (100% free, unlimited, zero API key required)
  - Automatic `words.json` timing export for word-synced animations & highlights!
- **Built-In Motion Graphics Kit (`video/src/components/`)** — Reusable Remotion components: lined notebook paper (LTR & RTL), animated ChatGPT UI card, highlighter brush sweeps, paper receipts, animated bar charts, mascot, and caption pills.
- **Royalty-Free Audio Synthesizers (`scripts/sfx.py` & `scripts/music.py`)** — Local Python scripts that generate clean pops, whooshes, pen scratches, and background music beds with zero copyright issues.

---

## Quick Start (5 Minutes)

### 1. Prerequisites
- **Node.js 18+** (`node -v`)
- **FFmpeg** (`ffmpeg -version`)
- **Python 3.10+** (`python --version`)

### 2. Clone & Install
```bash
git clone https://github.com/oussemaboukhchim/free-chatgpt-video-studio.git
cd free-chatgpt-video-studio
cd video && npm install && cd ..
```

### 3. Configure Free AI Audio (Optional — for Gemini TTS)
Copy `.env.example` to `.env` and paste your free API key from [Google AI Studio](https://aistudio.google.com/):
```bash
cp .env.example .env
```
*(Or skip the API key completely and use `--engine edge` with `pip install edge-tts`!)*

### 4. Generate Voiceover, SFX & Music
```bash
# Option A: Google AI Studio Gemini TTS (uses GEMINI_API_KEY from .env)
python scripts/tts.py --engine gemini --script script.txt

# Option B: Microsoft Edge TTS (100% free, unlimited, no API key)
python scripts/tts.py --engine edge --script script.txt

# Generate synthesized SFX & background music bed
python scripts/sfx.py
python scripts/music.py --mood bright
```

### 5. Preview & Render in 1080p
```bash
cd video
npm run studio        # Live interactive preview in Remotion Studio
npm run stills -- 2 6 # Export PNG frames for quick visual QA
npm run render        # Render full 1080p MP4 -> video/out/video.mp4
```

---

## Clone Any Reference Video's Style

1. Drop a short reference `.mp4` into `reference/`.
2. Run the style analyzer:
   ```bash
   python scripts/analyze.py reference/my-style.mp4 --out analysis/my-style
   ```
3. Upload the generated `palette.png` and `motion/` sheets into **ChatGPT Free** with [`prompts/02-clone-style.md`](prompts/02-clone-style.md) to produce your `STYLE.md`.
4. Use [`prompts/01-director-script.md`](prompts/01-director-script.md) and [`prompts/03-build-scene.md`](prompts/03-build-scene.md) to generate your scenes in `video/src/scenes/`.

---

## Project Map

```text
free-chatgpt-video-studio/
├── prompts/                # Copy-paste prompts for ChatGPT Free
│   ├── 01-director-script.md
│   ├── 02-clone-style.md
│   └── 03-build-scene.md
├── reference/              # Drop any reference video (.mp4) here
├── scripts/
│   ├── analyze.py          # Extract palette, keyframes & 0.1s motion strips
│   ├── tts.py              # Free AI voiceover (Gemini TTS + edge-tts) -> words.json
│   ├── sfx.py              # Synthesized motion-graphics sound effects
│   └── music.py            # Synthesized royalty-free background music bed
├── video/                  # Remotion 4 project (1920x1080 @ 30fps)
│   └── src/
│       ├── components/     # NotebookStage, ChatGPTCard, ExplainerKit
│       ├── scenes/         # IntroScene, ResultScene (+ your custom scenes)
│       ├── timing.ts       # Word-level sync helpers (line, word, cutBefore, prog)
│       └── Video.tsx       # Main timeline composition
├── AGENT_GUIDE.md          # Complete rules for AI coding agents & ChatGPT
├── .env.example            # Safe API key template (.env is gitignored)
└── LICENSE                 # MIT License
```

---

## Credits & Inspiration

- Built with [Remotion](https://www.remotion.dev/) (programmatic video in React).
- Reference-analysis workflow and local audio-synthesis approach inspired by [`motalim-ai/motion-starter-kit`](https://github.com/motalim-ai/motion-starter-kit) (MIT License) and modern community Remotion UI kits.

## License

MIT — Free for personal and commercial YouTube channels. See [LICENSE](LICENSE).
