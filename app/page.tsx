import dynamic from 'next/dynamic';
import { AboutSection } from '@/components/about/AboutSection';
import { SkillsConstellation } from '@/components/skills/SkillsConstellation';
import { ProjectsUniverse } from '@/components/projects/ProjectsUniverse';
import { AchievementsTimeline } from '@/components/achievements/AchievementsTimeline';
import { ContactSection } from '@/components/contact/ContactSection';
import { SaffronOrbitLine } from '@/components/ui/SaffronOrbitLine';

const HeroAstronautScene = dynamic(
  () =>
    import('@/components/three-d/HeroAstronautScene').then(
      (mod) => mod.HeroAstronautScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#050816]">
        <div className="flex select-none flex-col items-center gap-3 rounded-2xl border border-white/10 bg-orbit-navy/75 px-6 py-4 backdrop-blur-md">
          <div className="h-7 w-7 animate-spin rounded-full border-[1.5px] border-orbit-blue/20 border-t-orbit-blue" />
          <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-slate-300">
            Entering Orbit
          </span>
        </div>
      </div>
    ),
  }
);

export default function HomePage() {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#050816] text-slate-100">
      {/* Full-Viewport Cinematic 3D Canvas */}
      <div className="fixed inset-0 z-0">
        <HeroAstronautScene />
      </div>

      {/* Light atmospheric readability scrim — keeps left nebula & stars clearly visible */}
      <div
        className="pointer-events-none fixed inset-0 z-10 bg-[linear-gradient(90deg,rgba(5,8,22,0.58)_0%,rgba(5,8,22,0.28)_34%,rgba(5,8,22,0)_58%)] max-lg:bg-[linear-gradient(0deg,rgba(5,8,22,0.72)_0%,rgba(5,8,22,0.26)_42%,rgba(5,8,22,0)_72%)]"
        aria-hidden="true"
      />

      {/* Refined Minimal Navigation Bar */}
      <header className="fixed inset-x-0 top-0 z-30 select-none border-b border-white/[0.06] bg-[#050816]/45 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-10 sm:py-4">
          <a
            href="#hero"
            className="flex items-center gap-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.26em] text-white transition hover:text-orbit-blue focus:outline-none focus-visible:ring-1 focus-visible:ring-orbit-blue/60"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-orbit-blue shadow-[0_0_10px_#48C6FF]" />
            <span>ADITYA</span>
            <span className="hidden text-slate-500 sm:inline">/ BEYOND THE ORBIT</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-300 sm:gap-7"
          >
            <a
              href="https://github.com/innocentgaming"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white focus:outline-none focus-visible:text-orbit-blue"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/aditya-yadav-cse17/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden transition-colors hover:text-white focus:outline-none focus-visible:text-orbit-blue sm:inline"
            >
              LinkedIn
            </a>
            <a
              href="/assets/Aditya-Yadav-Resume.pdf"
              download="Aditya-Yadav-Resume.pdf"
              data-cursor="cta"
              data-cursor-label="PDF"
              className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[10px] text-slate-100 transition-all duration-200 hover:border-orbit-blue/50 hover:bg-orbit-blue/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue/50"
            >
              Resume
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Content */}
      <main
        id="hero"
        className="relative z-20 mx-auto flex min-h-screen max-w-7xl flex-col justify-end px-6 pb-14 pt-24 sm:px-10 sm:pb-16 lg:justify-center lg:pb-12"
      >
        <div className="max-w-[540px] text-center lg:text-left">
          <div className="mb-5 inline-flex select-none items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.26em] text-orbit-blue/90 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-orbit-blue/90 shadow-[0_0_8px_#48C6FF]" />
            Portfolio · Pune, India
          </div>

          <p className="font-mono text-xs font-medium uppercase tracking-[0.4em] text-slate-200 drop-shadow-[0_2px_10px_rgba(5,8,22,0.85)] sm:text-[13px]">
            ADITYA YADAV
          </p>

          <h1 className="mt-3 font-display text-[2.65rem] font-extrabold leading-[0.95] tracking-[-0.035em] text-white drop-shadow-[0_4px_24px_rgba(5,8,22,0.75)] sm:text-6xl lg:text-[4.65rem]">
            BEYOND
            <span className="block bg-gradient-to-r from-orbit-blue via-sky-200 to-orbit-violet bg-clip-text text-transparent">
              THE ORBIT
            </span>
          </h1>

          <p className="mt-6 text-[13px] font-medium tracking-[0.04em] text-slate-200 sm:text-[15px]">
            Computer Engineering Student
            <span className="mx-2 text-slate-500">|</span>
            Developer
            <span className="mx-2 text-slate-500">|</span>
            Problem Solver
          </p>

          <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-slate-400 sm:text-sm lg:mx-0">
            Every idea begins somewhere. Mine begins beyond the orbit.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5 lg:justify-start">
            <a
              href="#about"
              draggable={false}
              data-magnetic
              data-cursor="cta"
              data-cursor-label="ORBIT"
              className="group relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-orbit-blue to-orbit-violet px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-950 shadow-[0_8px_32px_rgba(72,198,255,0.28),inset_0_1px_0_rgba(255,255,255,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(139,92,246,0.45),inset_0_1px_0_rgba(255,255,255,0.6)] active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]"
            >
              <span>EXPLORE MY UNIVERSE</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </a>

            <a
              href="#projects"
              draggable={false}
              data-magnetic
              data-cursor="cta"
              data-cursor-label="WORK"
              className="group inline-flex select-none items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.045] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-orbit-blue/55 hover:bg-orbit-blue/10 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]"
            >
              <span>VIEW MY PROJECTS</span>
              <span
                aria-hidden="true"
                className="text-slate-400 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-orbit-blue"
              >
                ↗
              </span>
            </a>
          </div>
        </div>
        {/* Subtle Scroll Indicator */}
        <div
          className="pointer-events-none absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 select-none flex-col items-center gap-2 sm:flex"
          aria-hidden="true"
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.32em] text-slate-500">
            Scroll
          </span>
          <div className="h-7 w-px bg-gradient-to-b from-orbit-blue/60 to-transparent" />
        </div>
      </main>

      {/* Phase 2 — About Me Section */}
      <AboutSection />

      {/* Phase 3 — Skills Constellation Section */}
      <SkillsConstellation />

      {/* Phase 4 — Project Universe Section */}
      <ProjectsUniverse />

      {/* Signature scroll-driven saffron orbit line & chapter progress */}
      <SaffronOrbitLine />

      {/* Phase 5 — Achievements & Experience Comet-Trail Timeline */}
      <AchievementsTimeline />

      {/* Phase 6 — Contact Signal Section */}
      <ContactSection />
    </div>
  );
}
