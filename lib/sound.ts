'use client';

const SOUND_PREF_KEY = 'bto_sound_pref';
const SOUND_VOLUME_KEY = 'bto_sound_volume';
const AUDIO_SRC = '/assets/audio/ambient-space.wav';
const DEFAULT_VOLUME = 0.24;

let bgAudio: HTMLAudioElement | null = null;
let sfxCtx: AudioContext | null = null;
let fadeTimer: number | null = null;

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
    audio.preload = 'none';
    audio.volume = 0;
    bgAudio = audio;
  }
  return bgAudio;
}

function clearFade() {
  if (fadeTimer !== null) {
    window.clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

export function startAmbientMusic() {
  const audio = getBgAudio();
  if (!audio) return;
  clearFade();

  const target = getSavedVolume();
  audio.play().then(() => {
    fadeTimer = window.setInterval(() => {
      if (!audio) return clearFade();
      const next = Math.min(target, audio.volume + 0.02);
      audio.volume = next;
      if (next >= target) clearFade();
    }, 60);
  }).catch(() => {
    // Autoplay blocked until direct user interaction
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
    const next = Math.max(0, audio.volume - 0.03);
    audio.volume = next;
    if (next <= 0.005) {
      clearFade();
      audio.pause();
    }
  }, 45);
}

function playSoftChime(startFreq: number, endFreq: number, durationSec: number, gainPeak: number) {
  if (typeof window === 'undefined') return;
  if (getSavedSoundPref() !== 'on') return;
  if (document.hidden) return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!sfxCtx) sfxCtx = new AudioCtx();
    if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});

    const now = sfxCtx.currentTime;
    const osc = sfxCtx.createOscillator();
    const gain = sfxCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(sfxCtx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio context errors on restricted devices
  }
}

export function playPlanetClickSound() {
  playSoftChime(520, 340, 0.16, 0.045);
}

export function playCaseStudyOpenSound() {
  playSoftChime(392, 587, 0.24, 0.04);
}
