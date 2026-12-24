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
- **04 / Project Universe:** One shared lazy-loaded 3D `<Canvas>` rendering 7 distinct procedural planets, synced keyboard strip, mobile touch list, `Plain List` recruiter toggle, and full case study modals:
  1. **MediLink CARE** (First Prize — FIT-FEST 2026)
  2. **MediStock AI**
  3. **ScamShield AI**
  4. **BreatheSmart AI**
  5. **EcoTrack**
  6. **StadiumGPT**
  7. **Clarity Legal AI**
- **05 / Achievements:** Comet-trail timeline highlighting verified awards, hackathon builds, CSI Student Chapter, and AR/VR Club leadership.
- **06 / Contact Signal:** Space station artwork, validated `mailto:` form, one-click copy-email, GitHub, LinkedIn, and resume links.
- **Ambient Space Audio:** Original 18-second seamless loop (`775.2 KB`), strictly opt-in, remembered across reloads, pauses on tab switch, volume slider popover, and soft Web Audio interaction chimes.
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
│   ├── projects/          # Shared 3D planets canvas, list view & case studies
│   ├── skills/            # Chapter 03 constellation
│   ├── three-d/           # Persistent Hero 3D space scene
│   └── ui/                # Cursor, saffron orbit line, shortcuts, navigator
├── data/                  # Centralized project, skill & achievement data
├── lib/                   # Ambient audio & Web Audio SFX controller
├── public/assets/         # Compressed GLB models, textures, audio, PDF resume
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
