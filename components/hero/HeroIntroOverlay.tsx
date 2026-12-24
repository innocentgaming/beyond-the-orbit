'use client';

import { useEffect, useState } from 'react';

interface HeroIntroOverlayProps {
  progress: number;
  onEnter: (withSound: boolean) => void;
}

const SESSION_KEY = 'bto_hero_intro_seen';

export function HeroIntroOverlay({ progress, onEnter }: HeroIntroOverlayProps) {
  const [phase, setPhase] = useState<'loading' | 'sequence' | 'done'>('loading');
  const [seqStep, setSeqStep] = useState<0 | 1 | 2>(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = window.sessionStorage.getItem(SESSION_KEY) === '1';
    if (reduced || seen) {
      setPhase('done');
      setVisible(false);
    }
  }, []);

  const finishIntro = (withSound: boolean) => {
    window.sessionStorage.setItem(SESSION_KEY, '1');
    onEnter(withSound);
    setPhase('sequence');
    setSeqStep(0);

    // 3-second cinematic reveal sequence
    window.setTimeout(() => setSeqStep(1), 850);
    window.setTimeout(() => setSeqStep(2), 2100);
    window.setTimeout(() => {
      setPhase('done');
      setVisible(false);
    }, 3000);
  };

  const skipIntro = () => {
    window.sessionStorage.setItem(SESSION_KEY, '1');
    onEnter(false);
    setPhase('done');
    setVisible(false);
  };

  if (!visible || phase === 'done') return null;

  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));
  const isReady = clampedProgress >= 95;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#03040A] px-6 text-center transition-opacity duration-700 ${
        phase === 'sequence' && seqStep === 2 ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Skip control */}
      <button
        type="button"
        onClick={skipIntro}
        className="absolute right-6 top-6 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300 transition hover:border-[#FF9F45]/60 hover:text-[#F4F1EA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
      >
        Skip Intro
      </button>

      {phase === 'loading' ? (
        <div className="flex max-w-md flex-col items-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-[#FF9F45]">
            Beyond The Orbit
          </p>

          {/* Real asset loading percentage */}
          <p className="mt-5 font-display text-5xl font-extrabold tabular-nums tracking-[-0.04em] text-[#F4F1EA] sm:text-6xl">
            {clampedProgress}%
          </p>

          <div className="mt-5 h-px w-56 overflow-hidden bg-white/15">
            <div
              className="h-full bg-[#FF9F45] transition-all duration-300 ease-out"
              style={{ width: `${clampedProgress}%` }}
            />
          </div>

          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-400">
            {isReady ? 'Signal Locked' : 'Aligning Orbital Assets'}
          </p>

          {/* Entry choices */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={!isReady}
              onClick={() => finishIntro(true)}
              className="rounded-full bg-[#FF9F45] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#03040A] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
            >
              Enter with sound
            </button>
            <button
              type="button"
              disabled={!isReady}
              onClick={() => finishIntro(false)}
              className="rounded-full border border-white/20 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4F1EA] transition hover:border-[#FF9F45]/60 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
            >
              Enter silently
            </button>
          </div>
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center">
          {/* Point of light */}
          <div
            className={`rounded-full bg-[#F4F1EA] shadow-[0_0_28px_#FF9F45,0_0_80px_rgba(255,159,69,0.75)] transition-all duration-700 ${
              seqStep === 0
                ? 'h-2.5 w-2.5 scale-100 opacity-100'
                : 'h-2.5 w-2.5 scale-[2.2] opacity-80'
            }`}
          />

          {/* Opening signal line */}
          <p
            className={`mt-8 max-w-md font-display text-xl font-medium tracking-[-0.01em] text-[#F4F1EA] transition-all duration-700 sm:text-2xl ${
              seqStep >= 1 ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
            }`}
          >
            Somewhere in Pune, a signal begins.
          </p>
        </div>
      )}
    </div>
  );
}
