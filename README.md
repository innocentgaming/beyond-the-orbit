# ADITYA — BEYOND THE ORBIT

> Personal space-exploration portfolio of **Aditya Yadav** — Computer Engineering student in Pune building web and AI projects.

**Live Website:** https://beyond-the-orbit-hazel.vercel.app/  
**Repository:** https://github.com/innocentgaming/beyond-the-orbit

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.188-000000?style=flat-square&logo=three.js)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

## Features

- **01 / Hero:** Persistent Three.js / React Three Fiber 3D scene (Earth with compressed 2K/1K clouds & night lights, Moon, ISS, astronaut with woven fabric normal map, layered stars & nebula) behind an opaque full-screen intro loader with `"Enter with sound"` / `"Enter silently"` and Escape skip.
- **02 / About:** Introduction, portrait, education (GH Raisoni College of Engineering & Management, Pune, 2024–2028), development journey, and resume download.
- **03 / Skills Constellation:** Interactive star-map constellation with category filters and tap/hover exploration.
- **04 / Projects:** Featured **MediLink CARE** card (`1st Prize — FIT-FEST 2026`) plus a clean responsive grid (`3` cols desktop, `2` tablet, `1` mobile) with case study popups and a viewport-level `Project index` modal in the navbar:
  1. **MediLink CARE** (First Prize — FIT-FEST 2026)
  2. **MediStock AI**
  3. **ScamShield AI**
  4. **BreatheSmart AI**
  5. **EcoTrack**
  6. **StadiumGPT**
  7. **Clarity Legal AI**
- **05 / Achievements:** Comet-trail timeline highlighting verified awards, hackathon builds, CSI Student Chapter, and AR/VR Club leadership.
- **06 / Contact Signal:** Space station artwork, validated `mailto:` form, one-click copy-email, GitHub, LinkedIn, and resume links.
- **Cinematic Space Audio (`public/audio/`):** Seamless deep-space ambient loop (`space-ambient.mp3`, default `15%` volume) with opt-in playback, fade in/out, tab-hide pause, persistent on/off & volume controls, real playback state indicator, and subtle SFX (`ui-click.mp3`, `space-whoosh.mp3`, `hud-beep.mp3`, `radio-static.mp3`).
- **Keyboard Shortcuts:** Press `1`–`6` to jump between chapters, `M` to toggle audio, `?` to view shortcuts, and `Esc` to close overlays.

## Project Structure

```text
my-portfolio/
├── app/                   # Next.js App Router layout, page, SEO, OG image
├── components/
│   ├── about/             # Chapter 02
│   ├── achievements/      # Chapter 05
│   ├── contact/           # Chapter 06
│   ├── hero/              # Intro portal & persistent audio controls
│   ├── projects/          # Featured card, responsive grid, index portal & case studies
│   ├── skills/            # Chapter 03 constellation
│   ├── three-d/           # Persistent Hero 3D space scene
│   └── ui/                # Cursor, saffron orbit line, shortcuts, navigator
├── data/                  # Centralized project, skill & achievement data
├── lib/                   # Ambient audio & SFX controller
├── public/
│   ├── audio/             # Pixabay MP3 soundtrack & UI/space SFX
│   └── assets/            # Compressed GLB models, textures, fallback WAV, PDF resume
├── tests/                 # Zero-dependency Node test suite
├── .github/               # CI workflow & Dependabot configuration
├── CREDITS.md             # Asset sources and license credits
└── SECURITY.md            # Security reporting policy
```

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm run typecheck   # TypeScript type checking
npm run lint        # ESLint
npm test            # Node built-in test suite
npm run build       # Production build
npm run start       # Run production server
```

## Deployment

Deployed on Vercel (`vercel.json` sets immutable caching for `.glb`, `.wasm`, and textures).

```bash
npm run deploy:prod
```

## Asset Credits & Security

- All 3D models, textures, decoders, and audio sources are listed in [`CREDITS.md`](./CREDITS.md).
- Security policy and vulnerability reporting: [`SECURITY.md`](./SECURITY.md).

---

*Go beyond. Build the future.*
