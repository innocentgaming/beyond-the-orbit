'use client';

import { useEffect, useState } from 'react';

const CHAPTERS = [
  { id: 'hero', code: '01', label: 'Hero' },
  { id: 'about', code: '02', label: 'About' },
  { id: 'skills', code: '03', label: 'Skills' },
  { id: 'projects', code: '04', label: 'Projects' },
  { id: 'achievements', code: '05', label: 'Milestones' },
  { id: 'contact', code: '06', label: 'Contact' },
];

/**
 * Signature scroll-driven saffron orbit line that travels vertically along
 * the viewport edge and closes into a glowing ring when reaching Contact.
 */
export function SaffronOrbitLine() {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState('hero');

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(mq.matches ? 1 : ratio);

      let current = 'hero';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.42) {
          current = ch.id;
        }
      }
      setActiveId(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const ringCircumference = 2 * Math.PI * 13;

  return (
    <nav
      aria-label="Chapter progress navigation"
      className="fixed right-7 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-4 xl:flex"
    >
      {/* Traveling saffron orbit line — centered strictly on the dots */}
      <div className="relative flex flex-col items-center gap-3 py-1">
        <div
          aria-hidden="true"
          className="absolute bottom-2.5 left-1/2 top-2.5 w-px -translate-x-1/2 bg-white/[0.14]"
        />
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-2.5 w-[2px] -translate-x-1/2 origin-top rounded-full bg-[#FF9F45] shadow-[0_0_10px_#FF9F45]"
          style={{
            height: 'calc(100% - 1.25rem)',
            transform: `translateX(-50%) scaleY(${progress})`,
          }}
        />
        {CHAPTERS.map((ch) => {
          const isActive = activeId === ch.id;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              aria-label={`${ch.code} ${ch.label}`}
              title={`${ch.code} / ${ch.label}`}
              data-cursor="link"
              className="group relative z-10 flex h-5 w-5 items-center justify-center rounded-full focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF9F45]"
            >
              <span
                className={`h-2 w-2 rounded-full border transition-all duration-300 ${
                  isActive
                    ? 'scale-125 border-[#FF9F45] bg-[#FF9F45] shadow-[0_0_10px_#FF9F45]'
                    : 'border-slate-400 bg-[#03040A] group-hover:border-[#FF9F45]'
                }`}
              />
            </a>
          );
        })}
      </div>

      {/* Closing orbital ring at bottom — completes into a full saffron circle at Contact */}
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="16"
          cy="16"
          r="13"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
        />
        <circle
          cx="16"
          cy="16"
          r="13"
          fill="none"
          stroke="#FF9F45"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray={ringCircumference}
          strokeDashoffset={ringCircumference * (1 - progress)}
          style={{
            filter:
              progress > 0.92
                ? 'drop-shadow(0 0 6px rgba(255,159,69,0.9))'
                : 'none',
          }}
        />
      </svg>
    </nav>
  );
}
