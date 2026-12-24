'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { HeroIntroOverlay } from './HeroIntroOverlay';
import {
  bindAudioUnlock,
  getSavedSoundPref,
  getSavedVolume,
  pauseAmbientMusic,
  playSectionChangeSound,
  setSavedSoundPref,
  setSavedVolume,
  startAmbientMusic,
} from '@/lib/sound';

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
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(0.24);
  const [panelOpen, setPanelOpen] = useState(false);
  const [recruiterMode, setRecruiterMode] = useState(false);

  useEffect(() => {
    const pref = getSavedSoundPref();
    if (pref === 'on') {
      setMuted(false);
      // Resume on next gesture if browser blocks autoplay on reload
      bindAudioUnlock();
    }
    setVolume(getSavedVolume());
    if (window.localStorage.getItem('bto_recruiter_mode') === '1') {
      setRecruiterMode(true);
    }

    // Soft subtle tone when transitioning between portfolio chapters
    let lastSection = 'hero';
    const sectionIds = ['hero', 'about', 'skills', 'projects', 'achievements', 'contact'];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible && visible.target.id !== lastSection) {
          lastSection = visible.target.id;
          playSectionChangeSound();
        }
      },
      { threshold: 0.45 }
    );
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }

    const onVisibility = () => {
      if (document.hidden) {
        pauseAmbientMusic(false);
      } else if (getSavedSoundPref() === 'on') {
        startAmbientMusic();
      }
    };
    const onShortcutToggle = () => {
      setMuted((prev) => {
        const nextMuted = !prev;
        setSavedSoundPref(!nextMuted);
        if (nextMuted) pauseAmbientMusic(true);
        else startAmbientMusic();
        return nextMuted;
      });
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('bto:toggle-sound', onShortcutToggle);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('bto:toggle-sound', onShortcutToggle);
      pauseAmbientMusic(false);
    };
  }, []);

  const handleLoadProgress = useCallback((pct: number) => {
    setProgress((prev) => (pct > prev ? pct : prev));
  }, []);

  const toggleMute = () => {
    if (muted) {
      setSavedSoundPref(true);
      setMuted(false);
      startAmbientMusic();
    } else {
      setSavedSoundPref(false);
      setMuted(true);
      pauseAmbientMusic(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    setVolume(next);
    setSavedVolume(next);
    if (next > 0 && muted) {
      setSavedSoundPref(true);
      setMuted(false);
      startAmbientMusic();
    } else if (next === 0 && !muted) {
      setSavedSoundPref(false);
      setMuted(true);
      pauseAmbientMusic(false);
    }
  };

  const handleEnter = useCallback((withSound: boolean) => {
    setSavedSoundPref(withSound);
    if (withSound) {
      setMuted(false);
      startAmbientMusic();
    } else {
      setMuted(true);
      pauseAmbientMusic(false);
    }
  }, []);

  const toggleRecruiterMode = () => {
    setRecruiterMode((prev) => {
      const next = !prev;
      window.localStorage.setItem('bto_recruiter_mode', next ? '1' : '0');
      window.dispatchEvent(new CustomEvent('bto:recruiter-mode', { detail: next }));
      return next;
    });
  };

  return (
    <>
      <HeroIntroOverlay progress={progress} onEnter={handleEnter} />
      {recruiterMode ? (
        <div
          aria-hidden="true"
          className="h-full w-full bg-[radial-gradient(ellipse_at_75%_35%,rgba(127,180,255,0.12),transparent_55%),radial-gradient(ellipse_at_25%_75%,rgba(255,159,69,0.08),transparent_55%),#03040A]"
        />
      ) : (
        <HeroAstronautScene onLoadProgress={handleLoadProgress} />
      )}

      {/* Persistent audio & recruiter mode controls visible on every section */}
      <div className="fixed bottom-5 left-5 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleRecruiterMode}
          aria-pressed={recruiterMode}
          aria-label={recruiterMode ? 'Switch back to 3D mode' : 'Enable fast Recruiter mode without 3D'}
          className={`rounded-full border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] backdrop-blur-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45] ${
            recruiterMode
              ? 'border-[#FF9F45]/70 bg-[#FF9F45]/15 text-[#FF9F45]'
              : 'border-white/[0.12] bg-[#03040A]/85 text-slate-300 hover:border-[#FF9F45]/60 hover:text-[#FF9F45]'
          }`}
        >
          {recruiterMode ? '3D Off' : 'No 3D'}
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={!muted}
          aria-label={muted ? 'Unmute ambient space music' : 'Mute ambient space music'}
          data-cursor="button"
          data-cursor-label={muted ? 'SOUND' : 'MUTE'}
          className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#03040A]/85 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4F1EA]/90 backdrop-blur-md transition hover:border-[#FF9F45]/60 hover:text-[#FF9F45] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full transition ${
              muted ? 'bg-slate-500' : 'bg-[#FF9F45] shadow-[0_0_8px_#FF9F45]'
            }`}
          />
          <span>{muted ? 'Audio Off' : 'Audio On'}</span>
        </button>

        <button
          type="button"
          onClick={() => setPanelOpen((o) => !o)}
          aria-expanded={panelOpen}
          aria-label="Adjust ambient audio volume"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] bg-[#03040A]/85 font-mono text-[11px] text-slate-300 backdrop-blur-md transition hover:border-[#FF9F45]/60 hover:text-[#FF9F45] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9F45]"
        >
          {panelOpen ? '×' : '≡'}
        </button>

        {panelOpen && (
          <div className="flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#03040A]/90 px-3.5 py-2 backdrop-blur-md">
            <label
              htmlFor="bto-volume-slider"
              className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-400"
            >
              Vol
            </label>
            <input
              id="bto-volume-slider"
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={muted ? 0 : volume}
              onChange={handleVolumeChange}
              aria-label="Ambient music volume"
              className="h-1 w-20 cursor-pointer accent-[#FF9F45]"
            />
            <span className="w-7 text-right font-mono text-[9px] tabular-nums text-slate-300">
              {Math.round((muted ? 0 : volume) * 100)}%
            </span>
          </div>
        )}
      </div>
    </>
  );
}
