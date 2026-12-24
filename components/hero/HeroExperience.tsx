'use client';

import dynamic from 'next/dynamic';
import { useCallback, useRef, useState } from 'react';
import { HeroIntroOverlay } from './HeroIntroOverlay';

const HeroAstronautScene = dynamic(
  () =>
    import('@/components/three-d/HeroAstronautScene').then(
      (mod) => mod.HeroAstronautScene
    ),
  {
    ssr: false,
    loading: () => <div className="h-full w-full bg-[#03040A]" />,
  }
);

export function HeroExperience() {
  const [progress, setProgress] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioGainRef = useRef<GainNode | null>(null);
  const [muted, setMuted] = useState(true);

  const handleLoadProgress = useCallback((pct: number) => {
    setProgress((prev) => (pct > prev ? pct : prev));
  }, []);

  const startAmbientSound = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = 0.0001;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 250;
        filter.connect(master);
        master.connect(ctx.destination);

        for (const freq of [55, 82.41, 110]) {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const g = ctx.createGain();
          g.gain.value = freq === 55 ? 0.45 : 0.2;
          osc.connect(g);
          g.connect(filter);
          osc.start();
        }
        audioCtxRef.current = ctx;
        audioGainRef.current = master;
      }

      const ctx = audioCtxRef.current;
      const gain = audioGainRef.current;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (gain) {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 1.2);
      }
      setMuted(false);
    } catch {
      setMuted(true);
    }
  }, []);

  const toggleMute = () => {
    if (muted) {
      startAmbientSound();
    } else {
      const ctx = audioCtxRef.current;
      const gain = audioGainRef.current;
      if (ctx && gain) {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      }
      setMuted(true);
    }
  };

  const handleEnter = useCallback(
    (withSound: boolean) => {
      if (withSound) startAmbientSound();
    },
    [startAmbientSound]
  );

  return (
    <>
      <HeroIntroOverlay progress={progress} onEnter={handleEnter} />
      <HeroAstronautScene onLoadProgress={handleLoadProgress} />

      {/* Hero mute/sound toggle */}
      <button
        type="button"
        onClick={toggleMute}
        aria-pressed={!muted}
        aria-label={muted ? 'Unmute ambient space audio' : 'Mute ambient space audio'}
        data-cursor="button"
        data-cursor-label={muted ? 'SOUND' : 'MUTE'}
        className="fixed bottom-5 left-5 z-30 inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#03040A]/80 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4F1EA]/85 backdrop-blur-md transition hover:border-[#FF9F45]/60 hover:text-[#FF9F45] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
      >
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full transition ${
            muted ? 'bg-slate-500' : 'bg-[#FF9F45] shadow-[0_0_8px_#FF9F45]'
          }`}
        />
        <span>{muted ? 'Audio Off' : 'Audio On'}</span>
      </button>
    </>
  );
}
