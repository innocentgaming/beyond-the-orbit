'use client';

const SOUND_PREF_KEY = 'bto_sound_pref';
const SOUND_VOLUME_KEY = 'bto_sound_volume';
const AUDIO_SRC = '/assets/audio/ambient-space.wav';
const DEFAULT_VOLUME = 0.28;

let bgAudio: HTMLAudioElement | null = null;
let sfxCtx: AudioContext | null = null;
let fadeTimer: number | null = null;
let unlockBound = false;

export function getSavedSoundPref(): 'on' | 'off' | null {
  if (typeof window === 'undefined') return null;
  const val = window.localStorage.getItem(SOUND_PREF_KEY);
  return val === 'on' || val === 'off' ? val : null;
}

export function setSavedSoundPref(enabled: boolean) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(SOUND_PREF_KEY, enabled ? 'on' : 'off');
}

export function getSavedVolume(): number {
  if (typeof window === 'undefined') return DEFAULT_VOLUME;
  const raw = Number(window.localStorage.getItem(SOUND_VOLUME_KEY));
  if (Number.isFinite(raw) && raw >= 0 && raw <= 1) return raw;
  return DEFAULT_VOLUME;
}

export function setSavedVolume(vol: number) {
  const clamped = Math.max(0, Math.min(1, vol));
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SOUND_VOLUME_KEY, clamped.toFixed(2));
  }
  if (bgAudio && !bgAudio.paused) {
    bgAudio.volume = clamped;
  }
}

function getBgAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!bgAudio) {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audio.addEventListener('error', () => {
      console.warn('[sound] Failed to load ambient audio:', AUDIO_SRC);
    });
    bgAudio = audio;
  }
  return bgAudio;
}

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sfxCtx) sfxCtx = new AudioCtx();
    if (sfxCtx.state === 'suspended') {
      sfxCtx.resume().catch(() => {});
    }
    return sfxCtx;
  } catch {
    return null;
  }
}

function clearFade() {
  if (fadeTimer !== null) {
    window.clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

export function bindAudioUnlock() {
  if (typeof window === 'undefined' || unlockBound) return;
  unlockBound = true;
  const unlock = () => {
    ensureAudioContext();
    if (getSavedSoundPref() === 'on') {
      startAmbientMusic();
    }
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
    unlockBound = false;
  };
  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
  window.addEventListener('keydown', unlock, { once: true, passive: true });
}

export function startAmbientMusic() {
  ensureAudioContext();
  const audio = getBgAudio();
  if (!audio) return;
  clearFade();

  const target = getSavedVolume();
  if (target <= 0) return;

  audio
    .play()
    .then(() => {
      fadeTimer = window.setInterval(() => {
        if (!audio) return clearFade();
        const next = Math.min(target, audio.volume + 0.025);
        audio.volume = next;
        if (next >= target) clearFade();
      }, 55);
    })
    .catch((err) => {
      // Browser blocked autoplay until direct user gesture — unlock on next click
      console.warn('[sound] Ambient playback waiting for user interaction:', err?.name || err);
      bindAudioUnlock();
    });
}

export function pauseAmbientMusic(fade = true) {
  if (!bgAudio) return;
  clearFade();
  const audio = bgAudio;

  if (!fade || audio.paused) {
    audio.volume = 0;
    audio.pause();
    return;
  }

  fadeTimer = window.setInterval(() => {
    const next = Math.max(0, audio.volume - 0.035);
    audio.volume = next;
    if (next <= 0.005) {
      clearFade();
      audio.pause();
    }
  }, 40);
}

function playSoftChime(
  startFreq: number,
  endFreq: number,
  durationSec: number,
  gainPeak: number
) {
  if (typeof window === 'undefined') return;
  // Strictly silent only when explicitly muted; paused tab stays quiet
  if (getSavedSoundPref() === 'off') return;
  if (document.hidden) return;

  const ctx = ensureAudioContext();
  if (!ctx) return;

  try {
    const scale = Math.max(0.25, getSavedVolume() / DEFAULT_VOLUME);
    const peak = Math.min(0.12, gainPeak * scale);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio context errors on restricted devices
  }
}

export function playPlanetHoverSound() {
  playSoftChime(640, 720, 0.08, 0.022);
}

export function playPlanetClickSound() {
  playSoftChime(520, 340, 0.16, 0.05);
}

export function playCaseStudyOpenSound() {
  playSoftChime(392, 587, 0.24, 0.045);
}

export function playCaseStudyCloseSound() {
  playSoftChime(520, 310, 0.18, 0.036);
}

export function playSectionChangeSound() {
  playSoftChime(294, 330, 0.14, 0.022);
}
