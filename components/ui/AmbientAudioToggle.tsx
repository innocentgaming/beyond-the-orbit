'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Minimal ambient deep-space audio toggle.
 * Off by default; synthesizes a quiet low-pass harmonic pad via Web Audio API
 * with zero external audio downloads.
 */
export function AmbientAudioToggle() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  const toggle = () => {
    if (!enabled) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;

        if (!ctxRef.current) {
          const ctx = new AudioCtx();
          const master = ctx.createGain();
          master.gain.value = 0.0001;

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 260;

          filter.connect(master);
          master.connect(ctx.destination);

          // Soft cosmic fifth drone (A1, E2, A2)
          for (const freq of [55, 82.41, 110]) {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = freq;
            const g = ctx.createGain();
            g.gain.value = freq === 55 ? 0.45 : 0.22;
            osc.connect(g);
            g.connect(filter);
            osc.start();
          }

          ctxRef.current = ctx;
          gainRef.current = master;
        }

        const ctx = ctxRef.current;
        const gain = gainRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        if (gain) {
          gain.gain.cancelScheduledValues(ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 1.1);
        }
        setEnabled(true);
      } catch {
        setEnabled(false);
      }
    } else {
      const ctx = ctxRef.current;
      const gain = gainRef.current;
      if (ctx && gain) {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      }
      setEnabled(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute ambient space audio' : 'Enable ambient space audio'}
      data-cursor="button"
      data-cursor-label={enabled ? 'MUTE' : 'SOUND'}
      className="fixed bottom-5 left-5 z-30 inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#03040A]/80 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4F1EA]/85 backdrop-blur-md transition hover:border-[#FF9F45]/60 hover:text-[#FF9F45] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full transition ${
          enabled
            ? 'bg-[#FF9F45] shadow-[0_0_8px_#FF9F45]'
            : 'bg-slate-500'
        }`}
      />
      <span>{enabled ? 'Audio On' : 'Audio Off'}</span>
    </button>
  );
}
