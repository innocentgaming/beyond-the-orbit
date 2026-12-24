'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ACHIEVEMENTS } from '@/data/achievements';

export function AchievementsTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [litCount, setLitCount] = useState(0);

  const visibleItems = useMemo(
    () => ACHIEVEMENTS.filter((item) => item.confirmed),
    []
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setRevealed(true);
      setProgress(1);
      setLitCount(visibleItems.length);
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

    const updateScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.78;
      const end = vh * 0.28;
      const total = rect.height + (start - end);
      const passed = start - rect.top;
      const ratio = total > 0 ? Math.min(1, Math.max(0, passed / total)) : 0;
      setProgress(ratio);
      setLitCount(Math.min(visibleItems.length, Math.floor(ratio * (visibleItems.length + 0.35))));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [visibleItems.length]);

  return (
    <section
      id="achievements"
      ref={sectionRef}
      aria-labelledby="achievements-heading"
      className="relative z-20 w-full overflow-hidden border-t border-white/[0.06] bg-[#03040A] py-24 sm:py-28 lg:py-32"
    >
      {/* Subtle warm saffron & cool blue ambient depth */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute right-0 top-20 h-[380px] w-[380px] rounded-full bg-[#FF9F45]/[0.05] blur-[140px]" />
        <div className="absolute bottom-16 left-0 h-[400px] w-[400px] rounded-full bg-[#7FB4FF]/[0.045] blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-6 sm:px-10">
        {/* Editorial Heading */}
        <div
          className={`border-b border-white/[0.08] pb-8 transition-all duration-700 ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#FF9F45]">
            05 / ACHIEVEMENTS &amp; EXPERIENCE
          </p>
          <h2
            id="achievements-heading"
            className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl lg:text-5xl"
          >
            MILESTONES IN{' '}
            <span className="text-[#FF9F45]">ORBIT.</span>
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#F4F1EA]/80 sm:text-[15px]">
            &ldquo;Some moments light up the whole path.&rdquo;
          </p>
        </div>

        {/* Comet-Trail Vertical Timeline */}
        <div ref={trackRef} className="relative mt-14 pl-10 sm:pl-14">
          {/* Base dormant path */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-[13px] top-4 w-px bg-white/[0.1] sm:left-[17px]"
          />

          {/* Glowing comet tail */}
          <div
            aria-hidden="true"
            className="absolute left-[13px] top-4 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#7FB4FF]/35 via-[#FF9F45]/75 to-[#FF9F45] shadow-[0_0_14px_rgba(255,159,69,0.5)] transition-transform duration-150 sm:left-[17px]"
            style={{
              height: 'calc(100% - 2rem)',
              transform: `scaleY(${progress})`,
            }}
          />

          {/* Traveling comet head */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[8px] h-3 w-3 rounded-full bg-[#F4F1EA] shadow-[0_0_14px_#FF9F45,0_0_28px_rgba(255,159,69,0.65)] transition-all duration-150 sm:left-[12px]"
            style={{
              top: `calc(1rem + ${(progress * 92).toFixed(2)}%)`,
              opacity: progress > 0.02 ? 1 : 0,
            }}
          />

          <ol className="space-y-7 sm:space-y-9">
            {visibleItems.map((item, idx) => {
              const isLit = idx < litCount;
              return (
                <li
                  key={item.id}
                  className={`relative rounded-2xl border p-6 transition-all duration-500 sm:p-7 ${
                    isLit
                      ? 'border-[#FF9F45]/35 bg-[#080B16] shadow-[0_12px_40px_rgba(0,0,0,0.45),0_0_24px_rgba(255,159,69,0.08)]'
                      : 'border-white/[0.06] bg-[#050711] opacity-60'
                  }`}
                >
                  {/* Milestone star node */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[32px] top-7 h-3 w-3 rounded-full border transition-all duration-500 sm:-left-[44px] sm:h-3.5 sm:w-3.5 ${
                      isLit
                        ? 'border-[#FF9F45] bg-[#FF9F45] shadow-[0_0_16px_rgba(255,159,69,0.85)]'
                        : 'border-slate-600 bg-[#03040A]'
                    }`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.22em]">
                    <span className={isLit ? 'text-[#FF9F45]' : 'text-slate-500'}>
                      {item.index} · {item.kind}
                    </span>
                    {item.dateLabel && (
                      <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-[9.5px] text-[#7FB4FF]">
                        {item.dateLabel}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-[#F4F1EA] sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#7FB4FF]/90">
                    {item.subtitle}
                  </p>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                    {item.detail}
                  </p>

                  {item.linkHref && item.linkLabel && (
                    <a
                      href={item.linkHref}
                      data-cursor="cta"
                      data-cursor-label={item.linkLabel.toUpperCase()}
                      className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF9F45] transition hover:text-[#F4F1EA]"
                    >
                      <span>{item.linkLabel}</span>
                      <span aria-hidden="true">→</span>
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Transition cue to Contact */}
        <div className="mt-20 border-t border-white/[0.06] pt-12 text-center">
          <div className="inline-flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.28em] text-slate-500">
            <div className="h-8 w-px bg-gradient-to-b from-[#FF9F45]/70 to-transparent" />
            <span>06 / Contact Signal</span>
          </div>
        </div>
      </div>
    </section>
  );
}
