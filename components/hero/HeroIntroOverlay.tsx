'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface HeroIntroOverlayProps {
  progress: number;
  onEnter: (withSound: boolean) => void;
}

const SESSION_KEY = 'bto_hero_intro_seen';
const SOUND_PREF_KEY = 'bto_sound_pref';
const SAFETY_UNLOCK_MS = 6000;

export function HeroIntroOverlay({ progress, onEnter }: HeroIntroOverlayProps) {
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<'loading' | 'sequence' | 'done'>('loading');
  const [seqStep, setSeqStep] = useState<0 | 1 | 2>(0);
  const [safetyReady, setSafetyReady] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  // Mount portal and check if intro was already seen this visit
  useEffect(() => {
    setMounted(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = window.sessionStorage.getItem(SESSION_KEY) === '1';
    if (reduced || seen) {
      setPhase('done');
      return;
    }

    // Never trap visitors if an asset stalls or fails to load
    const safety = window.setTimeout(() => setSafetyReady(true), SAFETY_UNLOCK_MS);
    return () => {
      window.clearTimeout(safety);
      clearTimers();
    };
  }, []);

  const restorePage = useCallback(() => {
    document.body.style.overflow = '';
    const shell = document.getElementById('portfolio-shell');
    if (shell) {
      shell.removeAttribute('aria-hidden');
      shell.removeAttribute('inert');
    }
  }, []);

  const skipIntro = useCallback(() => {
    clearTimers();
    window.sessionStorage.setItem(SESSION_KEY, '1');
    onEnter(false);
    restorePage();
    setPhase('done');
  }, [onEnter, restorePage]);

  const finishIntro = useCallback(
    (withSound: boolean) => {
      clearTimers();
      window.sessionStorage.setItem(SESSION_KEY, '1');
      window.localStorage.setItem(SOUND_PREF_KEY, withSound ? 'on' : 'off');
      onEnter(withSound);
      setPhase('sequence');
      setSeqStep(0);

      // 3-second sequence starts only after the visitor chooses an option
      timersRef.current.push(window.setTimeout(() => setSeqStep(1), 850));
      timersRef.current.push(window.setTimeout(() => setSeqStep(2), 2100));
      timersRef.current.push(
        window.setTimeout(() => {
          restorePage();
          setPhase('done');
        }, 3000)
      );
    },
    [onEnter, restorePage]
  );

  // Lock scrolling, hide background from keyboard/screen readers, handle Escape
  useEffect(() => {
    if (!mounted || phase === 'done') {
      restorePage();
      return;
    }

    document.body.style.overflow = 'hidden';
    const shell = document.getElementById('portfolio-shell');
    if (shell) {
      shell.setAttribute('aria-hidden', 'true');
      shell.setAttribute('inert', '');
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        skipIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      restorePage();
    };
  }, [mounted, phase, skipIntro, restorePage]);

  if (!mounted || phase === 'done') return null;

  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));
  const isReady = clampedProgress >= 95 || safetyReady;

  const overlay = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio loading screen"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        backgroundColor: '#03040A',
        cursor: 'auto',
      }}
      className={`flex flex-col items-center justify-center px-6 text-center transition-opacity duration-700 ${
        phase === 'sequence' && seqStep === 2
          ? 'pointer-events-none opacity-0'
          : 'opacity-100'
      }`}
    >
      {/* Skip control */}
      <button
        type="button"
        onClick={skipIntro}
        className="absolute right-6 top-6 rounded-full border border-white/20 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-200 transition hover:border-[#FF9F45] hover:text-[#FF9F45] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
      >
        Skip Intro (Esc)
      </button>

      {phase === 'loading' ? (
        <div className="flex max-w-md flex-col items-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-[#FF9F45]">
            Beyond The Orbit
          </p>

          <p className="mt-5 font-display text-5xl font-extrabold tabular-nums tracking-[-0.04em] text-[#F4F1EA] sm:text-6xl">
            {safetyReady && clampedProgress < 95 ? '100%' : `${clampedProgress}%`}
          </p>

          <div className="mt-5 h-px w-56 overflow-hidden bg-white/15">
            <div
              className="h-full bg-[#FF9F45] transition-all duration-300 ease-out"
              style={{ width: `${isReady ? Math.max(clampedProgress, 100) : clampedProgress}%` }}
            />
          </div>

          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-400">
            {isReady ? 'Signal Locked' : 'Aligning Orbital Assets'}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={!isReady}
              onClick={() => finishIntro(true)}
              className="cursor-pointer rounded-full bg-[#FF9F45] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#03040A] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
            >
              Enter with sound
            </button>
            <button
              type="button"
              disabled={!isReady}
              onClick={() => finishIntro(false)}
              className="cursor-pointer rounded-full border border-white/25 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4F1EA] transition hover:border-[#FF9F45] disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
            >
              Enter silently
            </button>
          </div>
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center">
          <div
            className={`rounded-full bg-[#F4F1EA] shadow-[0_0_28px_#FF9F45,0_0_80px_rgba(255,159,69,0.75)] transition-all duration-700 ${
              seqStep === 0
                ? 'h-2.5 w-2.5 scale-100 opacity-100'
                : 'h-2.5 w-2.5 scale-[2.2] opacity-80'
            }`}
          />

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

  return createPortal(overlay, document.body);
}
