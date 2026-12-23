'use client';

import { useEffect, useRef, useState } from 'react';

const INTERESTS = [
  'Software Development',
  'Data Structures and Algorithms',
  'Artificial Intelligence and Machine Learning',
  'Competitive Programming',
  'Web Development',
];

const JOURNEY_STEPS = [
  {
    index: '01',
    title: 'Started exploring programming and computer science',
    detail: 'Built curiosity around how software, logic, and systems work beneath the surface.',
  },
  {
    index: '02',
    title: 'Developed foundational programming skills',
    detail: 'Strengthened problem-solving fundamentals through code and core CS concepts.',
  },
  {
    index: '03',
    title: 'Explored web development and software engineering',
    detail: 'Moved from small exercises to structured, modern full-stack web interfaces.',
  },
  {
    index: '04',
    title: 'Participated in hackathons and collaborative projects',
    detail: 'Learned to build under pressure, communicate ideas, and ship as a team.',
  },
  {
    index: '05',
    title: 'Built practical AI-powered and software solutions',
    detail: 'Focused on applying engineering and AI to solve real-world problems.',
  },
  {
    index: '06',
    title: 'Continuing to develop skills for software development opportunities',
    detail: 'Sharpening DSA, systems thinking, and engineering craft for what comes next.',
  },
];

// Deterministic subtle star positions (avoids hydration mismatch)
const AMBIENT_STARS = [
  { top: '8%', left: '6%', size: 2, opacity: 0.45, delay: '0s' },
  { top: '16%', left: '88%', size: 1.5, opacity: 0.35, delay: '1.2s' },
  { top: '28%', left: '14%', size: 1.5, opacity: 0.3, delay: '2.1s' },
  { top: '42%', left: '94%', size: 2, opacity: 0.4, delay: '0.6s' },
  { top: '55%', left: '4%', size: 1.5, opacity: 0.28, delay: '1.8s' },
  { top: '68%', left: '82%', size: 2, opacity: 0.38, delay: '2.9s' },
  { top: '79%', left: '22%', size: 1.5, opacity: 0.32, delay: '0.9s' },
  { top: '91%', left: '72%', size: 2, opacity: 0.42, delay: '2.4s' },
];

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [timelineProgress, setTimelineProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setRevealed(true);
      setTimelineProgress(1);
      setActiveStep(JOURNEY_STEPS.length - 1);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(section);

    const handleScroll = () => {
      const tl = timelineRef.current;
      if (!tl) return;
      const rect = tl.getBoundingClientRect();
      const viewH = window.innerHeight;
      const start = viewH * 0.78;
      const end = viewH * 0.25;
      const total = rect.height + (start - end);
      const passed = start - rect.top;
      const ratio = total > 0 ? Math.min(1, Math.max(0, passed / total)) : 0;
      setTimelineProgress(ratio);
      setActiveStep(
        Math.min(
          JOURNEY_STEPS.length - 1,
          Math.floor(ratio * JOURNEY_STEPS.length)
        )
      );
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="relative z-20 w-full overflow-hidden border-t border-white/[0.06] bg-[#050816] py-24 sm:py-28 lg:py-32"
    >
      {/* Subtle cosmic ambient lighting & drifting stars */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-40 top-16 h-[420px] w-[420px] rounded-full bg-orbit-blue/[0.06] blur-[120px]" />
        <div className="absolute -right-40 bottom-20 h-[460px] w-[460px] rounded-full bg-orbit-violet/[0.07] blur-[130px]" />
        {AMBIENT_STARS.map((star, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-sky-200 animate-pulse-slow"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDelay: star.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10">
        {/* Editorial Section Header */}
        <div
          className={`flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6 transition-all duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-orbit-blue/90">
              // Profile &amp; Trajectory
            </p>
            <h2
              id="about-heading"
              className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl lg:text-5xl"
            >
              02 <span className="font-light text-slate-600">/</span> ABOUT
            </h2>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-slate-500">
            18.5204° N · 73.8567° E · PUNE, IN
          </p>
        </div>

        {/* Main 2-Column Editorial Grid */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:mt-16 lg:grid-cols-[minmax(280px,360px)_1fr] lg:gap-16">
          {/* Left Column — Framed Portrait & Metadata */}
          <div
            className={`transition-all delay-100 duration-700 ${
              revealed ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.26em] text-orbit-blue/80">
              / SRC_IDENTITY_PORTRAIT
            </p>

            <div className="group relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B1026]/80 p-2 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-sm transition-colors duration-300 hover:border-orbit-blue/35">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#071024]">
                <img
                  src="/images/aditya-portrait.jpg"
                  alt="Aditya Yadav — Computer Engineering Student and Developer"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                {/* Subtle editorial cyan/violet rim gradient */}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050816]/65 via-transparent to-orbit-blue/[0.08]"
                  aria-hidden="true"
                />
              </div>

              {/* Corner reticle accents */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-orbit-blue/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-orbit-violet/60"
              />
            </div>

            {/* Metadata row inspired by editorial portfolio */}
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-4 font-mono">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  Location
                </p>
                <p className="mt-1 text-xs font-medium text-slate-200">
                  Pune, India
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  Status
                </p>
                <p className="mt-1 flex items-center gap-2 text-xs font-medium text-orbit-blue">
                  <span className="h-1.5 w-1.5 rounded-full bg-orbit-blue shadow-[0_0_8px_#48C6FF]" />
                  Open to Roles
                </p>
              </div>
            </div>
          </div>

          {/* Right Column — Introduction, Interests, Education, Achievement & Resume */}
          <div
            className={`flex flex-col justify-between transition-all delay-200 duration-700 ${
              revealed ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <div>
              <h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.025em] text-white sm:text-3xl lg:text-[2.2rem]">
                Hi, I&apos;m{' '}
                <span className="bg-gradient-to-r from-orbit-blue via-sky-200 to-orbit-violet bg-clip-text text-transparent">
                  Aditya Yadav.
                </span>
              </h3>

              <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-slate-200 sm:text-base">
                I&apos;m a third-year Computer Engineering student, aspiring
                software developer and problem solver.
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-[15px]">
                I enjoy exploring technology, developing practical solutions and
                transforming ideas into real-world applications.
              </p>

              {/* Interests Overview */}
              <div className="mt-9 border-t border-white/[0.08] pt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-orbit-blue/85">
                  / CORE_INTERESTS
                </p>
                <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2">
                  {INTERESTS.map((interest) => (
                    <li
                      key={interest}
                      className="flex items-center gap-2.5 text-sm text-slate-300"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-orbit-blue to-orbit-violet"
                      />
                      <span>{interest}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Education & Achievement Cards */}
              <div className="mt-9 grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
                {/* Education Card */}
                <div className="rounded-2xl border border-white/[0.09] bg-white/[0.025] p-5 backdrop-blur-md transition-all duration-300 hover:border-orbit-blue/35 hover:bg-white/[0.04]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-orbit-blue/90">
                    / Education
                  </p>
                  <h4 className="mt-2.5 text-[15px] font-semibold leading-snug text-white">
                    GH Raisoni College of Engineering &amp; Management, Pune
                  </h4>
                  <p className="mt-1 text-xs text-slate-400">
                    Bachelor of Technology — Computer Engineering
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-slate-200">
                      2024–2028
                    </span>
                    <span className="rounded-full border border-orbit-blue/25 bg-orbit-blue/[0.08] px-2.5 py-1 text-sky-200">
                      Third Year
                    </span>
                    <span className="rounded-full border border-orbit-violet/25 bg-orbit-violet/[0.1] px-2.5 py-1 text-violet-200">
                      CGPA 8.0
                    </span>
                  </div>
                </div>

                {/* Compact Achievement Highlight */}
                <a
                  href="#projects"
                  data-cursor="project"
                  data-cursor-label="VIEW PROJECT"
                  className="group flex flex-col justify-between rounded-2xl border border-orbit-violet/25 bg-gradient-to-br from-orbit-violet/[0.1] via-white/[0.02] to-orbit-blue/[0.06] p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-orbit-blue/45 hover:shadow-[0_12px_36px_rgba(72,198,255,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue/60"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-violet-300">
                      / Achievement
                    </p>
                    <h4 className="mt-2.5 text-[15px] font-semibold leading-snug text-white">
                      FIT-FEST 2026 — First Prize Winner
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-300">
                      Project:{' '}
                      <span className="font-medium text-orbit-blue">
                        MediLink CARE
                      </span>
                    </p>
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300 transition-colors group-hover:text-white">
                    <span>Project Showcase</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </p>
                </a>
              </div>
            </div>

            {/* Download Resume CTA */}
            <div className="mt-9 flex flex-wrap items-center gap-5 border-t border-white/[0.08] pt-7">
              <a
                href="/assets/Aditya-Yadav-Resume.pdf"
                download="Aditya-Yadav-Resume.pdf"
                draggable={false}
                data-magnetic
                data-cursor="cta"
                data-cursor-label="PDF"
                className="group inline-flex select-none items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-orbit-blue to-orbit-violet px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-950 shadow-[0_8px_32px_rgba(72,198,255,0.24),inset_0_1px_0_rgba(255,255,255,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(139,92,246,0.38)] active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-orbit-blue/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]"
              >
                <span>Download Resume</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-y-0.5"
                >
                  ↓
                </span>
              </a>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                PDF · Verified Asset
              </span>
            </div>
          </div>
        </div>

        {/* My Journey — Animated Scroll Timeline */}
        <div className="mt-20 border-t border-white/[0.08] pt-16 sm:mt-24 sm:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-orbit-blue/85">
                / Trajectory
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                My Journey
              </h3>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
              Continuous Evolution
            </p>
          </div>

          <div ref={timelineRef} className="relative mt-10 pl-8 sm:pl-12">
            {/* Base track line */}
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-[11px] top-2 w-px bg-white/[0.1] sm:left-[15px]"
            />
            {/* Animated progress line */}
            <div
              aria-hidden="true"
              className="absolute left-[11px] top-2 w-px origin-top bg-gradient-to-b from-orbit-blue via-sky-300 to-orbit-violet transition-transform duration-150 sm:left-[15px]"
              style={{
                height: 'calc(100% - 1rem)',
                transform: `scaleY(${timelineProgress})`,
              }}
            />

            <ol className="space-y-6 sm:space-y-7">
              {JOURNEY_STEPS.map((step, idx) => {
                const isActive = idx <= activeStep;
                return (
                  <li
                    key={step.index}
                    className={`relative rounded-xl border p-5 transition-all duration-500 ${
                      isActive
                        ? 'border-white/[0.12] bg-white/[0.03] shadow-[0_8px_28px_rgba(0,0,0,0.28)]'
                        : 'border-white/[0.05] bg-white/[0.01] opacity-70'
                    } hover:border-orbit-blue/35 hover:bg-white/[0.045] hover:opacity-100`}
                  >
                    {/* Timeline node */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[27px] top-6 h-2.5 w-2.5 rounded-full border transition-all duration-500 sm:-left-[39px] sm:h-3 sm:w-3 ${
                        isActive
                          ? 'border-orbit-blue bg-orbit-blue shadow-[0_0_12px_#48C6FF]'
                          : 'border-slate-600 bg-[#050816]'
                      }`}
                    />
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-4">
                      <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-orbit-blue/90">
                        {step.index}
                      </span>
                      <div>
                        <h4 className="text-[15px] font-semibold text-white">
                          {step.title}
                        </h4>
                        <p className="mt-1 text-sm leading-relaxed text-slate-400">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
