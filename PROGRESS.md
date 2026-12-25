# Progress Tracker — ADITYA: BEYOND THE ORBIT

## Completed
- [x] **1. Hero & Intro Loader:** Opaque `#03040A` full-screen portal (`z-index: 10000`) with `"Enter with sound"` / `"Enter silently"`, Escape skip, 6s safety unlock, scroll lock, `inert`/`aria-hidden` on `#portfolio-shell`.
- [x] **2. Persistent 3D Journey:** Single fixed R3F canvas behind all 6 chapters, smooth `CatmullRomCurve3` scroll-driven camera path (Earth/astronaut/Moon → starfield → orbital plane → saffron arc → full pullback), pauses only when tab is hidden, seamless translucent section gradients.
- [x] **3. Explore & Navigation:** `"What do you want to explore?"` local keyword box with chips (`Projects`, `Skills`, `Achievements`, `Resume`, `Contact`), `"Project index"` button in navbar listing all 7 projects, `Approach` and `Try It` in every case study.
- [x] **4. Content Enrichment:** Added verified `features` & `learnings` to all 7 projects (`data/projects.ts`, `ProjectCaseStudyModal.tsx`), excluded Virtual5 & MANDISETU.
- [x] **5. 3D Project Planets:** Shared lazy-loaded `ProjectPlanetsCanvas.tsx` with 7 distinct procedural planets (`MediLink CARE` largest with saffron ring), keyboard strip, mobile touch list, and `Plain List` recruiter toggle.
- [x] **6. Space Music & SFX:** Seamless 18s loop (`public/assets/audio/ambient-space.wav`, `775.2 KB`), opt-in playback, saved mute & volume slider (`localStorage`), tab-hide pause, soft Web Audio chimes.
- [x] **7. Extras:** Recruiter mode (`No 3D` / `3D Off` toggle in bottom-left controls), keyboard shortcuts (`1`–`6`, `M`, `?`, `Esc`), and `orbit` typed Easter egg toast.
- [x] **8. Quality & Security:** Basic secret scan clean (0 hits), security headers in `next.config.mjs`, `SECURITY.md`, `.github/dependabot.yml`, `.github/workflows/ci.yml`, `tests/portfolio.test.mjs` (`4/4` pass), updated `README.md` & `CREDITS.md`.

## Audio Status (`public/audio/`)
- [x] `public/audio/space-ambient.mp3` — Installed (`4,535,693` bytes)
- [x] `public/audio/ui-click.mp3` — Installed (`35,108` bytes)
- [x] `public/audio/space-whoosh.mp3` — Installed (`60,672` bytes)
- [x] `public/audio/radio-static.mp3` — Installed (`259,134` bytes)
- [x] `public/audio/hud-beep.mp3` — Installed (`44,303` bytes)
- [x] `lib/sound.ts` wired for all 5 MP3 paths at `35%` default volume, seamless loop, fade-in/out, real playback state subscription, error reporting (`subscribeAudioError`), non-blacklisting SFX error handling, `preloadAmbientAudio()`, and tab-hide pause.
- [x] Live Vercel HTTP 206 + MPEG magic byte audit confirmed all 5 MP3s and fallback WAV serve cleanly.
- [x] `CREDITS.md` updated with all 5 Pixabay sources and licenses.

## Remaining / Needs Your Input
- ESLint configuration (`.eslintrc.json` + `eslint-config-next`) so `npm run lint` runs non-interactively in CI.
- Automated browser screenshots (`1440`, `768`, `390px`) & Lighthouse scores (Chrome remote debugging unavailable in this environment).
- Real screenshots of the 7 live project demos, GitHub URLs for `MediStock AI` / `ScamShield AI` / `BreatheSmart AI`, and exact certificate details for Chapter 05.
