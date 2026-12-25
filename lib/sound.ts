'use client';

const SOUND_PREF_KEY = 'bto_sound_pref';
const SOUND_VOLUME_KEY = 'bto_sound_volume';

// Primary Pixabay MP3 paths (public/audio/)
const AMBIENT_PRIMARY = '/audio/space-ambient.mp3';
// Existing local ambient loop fallback until space-ambient.mp3 is added
const AMBIENT_FALLBACK = '/assets/audio/ambient-space.wav';

const SFX_PATHS = {
  click: '/audio/ui-click.mp3',
  whoosh: '/audio/space-whoosh.mp3',
  beep: '/audio/hud-beep.mp3',
  radio: '/audio/radio-static.mp3',
} as const;

type SfxKey = keyof typeof SFX_PATHS;

const DEFAULT_VOLUME = 0.15;
const WHOOSH_COOLDOWN_MS = 3500;

let bgAudio: HTMLAudioElement | null = null;
let sfxCtx: AudioContext | null = null;
let fadeTimer: number | null = null;
let unlockBound = false;
let usedFallback = false;
let lastWhooshAt = 0;
const missingSfx = new Set<SfxKey>();
const sfxPool = new Map<SfxKey, HTMLAudioElement>();
const playbackListeners = new Set<(playing: boolean) => void>();

function notifyPlayback(playing: boolean) {
  playbackListeners.forEach((fn) => fn(playing));
}

export function isAmbientPlaying(): boolean {
  return !!(bgAudio && !bgAudio.paused && !bgAudio.ended && bgAudio.volume > 0);
}

export function subscribePlaybackState(listener: (playing: boolean) => void): () => void {
  playbackListeners.add(listener);
  listener(isAmbientPlaying());
  return () => {
    playbackListeners.delete(listener);
  };
}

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
    notifyPlayback(clamped > 0);
  }
}

function getBgAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!bgAudio) {
    const audio = new Audio(AMBIENT_PRIMARY);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;

    audio.addEventListener('playing', () => {
      notifyPlayback(getSavedVolume() > 0);
    });
    audio.addEventListener('pause', () => {
      notifyPlayback(false);
    });
    audio.addEventListener('ended', () => {
      notifyPlayback(false);
    });
    audio.addEventListener('error', () => {
      if (!usedFallback) {
        usedFallback = true;
        console.warn('[sound] space-ambient.mp3 not found, falling back to ambient-space.wav');
        audio.src = AMBIENT_FALLBACK;
        audio.load();
        if (getSavedSoundPref() === 'on') {
          audio.play().catch(() => notifyPlayback(false));
        }
      } else {
        console.warn('[sound] Failed to load ambient audio:', audio.src);
        notifyPlayback(false);
      }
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
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
    unlockBound = false;
    ensureAudioContext();
    if (getSavedSoundPref() === 'on') {
      startAmbientMusic();
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

export function startAmbientMusic() {
  ensureAudioContext();
  const audio = getBgAudio();
  if (!audio) return;
  clearFade();

  const target = getSavedVolume();
  if (target <= 0) {
    notifyPlayback(false);
    return;
  }

  if (audio.volume <= 0) {
    audio.volume = Math.min(target, 0.03);
  }

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise
      .then(() => {
        notifyPlayback(true);
        fadeTimer = window.setInterval(() => {
          if (!audio || audio.paused) return clearFade();
          const next = Math.min(target, audio.volume + 0.015);
          audio.volume = next;
          if (next >= target) clearFade();
        }, 65);
      })
      .catch((err) => {
        console.warn('[sound] Ambient playback waiting for interaction:', err?.name || err);
        notifyPlayback(false);
        bindAudioUnlock();
      });
  }
}

export function pauseAmbientMusic(fade = true) {
  if (!bgAudio) {
    notifyPlayback(false);
    return;
  }
  clearFade();
  const audio = bgAudio;

  if (!fade || audio.paused) {
    audio.volume = 0;
    audio.pause();
    notifyPlayback(false);
    return;
  }

  fadeTimer = window.setInterval(() => {
    const next = Math.max(0, audio.volume - 0.03);
    audio.volume = next;
    if (next <= 0.005) {
      clearFade();
      audio.volume = 0;
      audio.pause();
      notifyPlayback(false);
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
  if (getSavedSoundPref() !== 'on' || document.hidden) return;

  const ctx = ensureAudioContext();
  if (!ctx || ctx.state !== 'running') return;

  try {
    const scale = Math.max(0.25, getSavedVolume() / DEFAULT_VOLUME);
    const peak = Math.min(0.1, gainPeak * scale);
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
    // Ignore restricted AudioContext errors
  }
}

function playSfxFile(
  key: SfxKey,
  volumeFactor: number,
  fallbackChime?: [number, number, number, number]
) {
  if (typeof window === 'undefined') return;
  if (getSavedSoundPref() !== 'on' || document.hidden) return;

  if (missingSfx.has(key)) {
    if (fallbackChime) playSoftChime(...fallbackChime);
    return;
  }

  let el = sfxPool.get(key);
  if (!el) {
    el = new Audio(SFX_PATHS[key]);
    el.preload = 'none';
    el.addEventListener('error', () => {
      missingSfx.add(key);
    });
    sfxPool.set(key, el);
  }

  el.volume = Math.max(0, Math.min(1, getSavedVolume() * volumeFactor));
  el.currentTime = 0;
  el.play().catch(() => {
    missingSfx.add(key);
    if (fallbackChime) playSoftChime(...fallbackChime);
  });
}

export function playPlanetHoverSound() {
  // Intentionally silent on hover to avoid noisy UI playback
}

export function playPlanetClickSound() {
  playSfxFile('beep', 0.85, [520, 340, 0.16, 0.045]);
}

export function playCaseStudyOpenSound() {
  playSfxFile('click', 0.8, [392, 587, 0.22, 0.04]);
}

export function playCaseStudyCloseSound() {
  playSfxFile('click', 0.65, [520, 310, 0.16, 0.032]);
}

export function playSectionChangeSound() {
  const now = Date.now();
  // Rate-limit chapter transition whoosh to at most once every 3.5 seconds
  if (now - lastWhooshAt < WHOOSH_COOLDOWN_MS) return;
  lastWhooshAt = now;
  playSfxFile('whoosh', 0.55, [294, 330, 0.14, 0.02]);
}

export function playRadioStaticSound() {
  if (typeof window === 'undefined') return;
  if (!isAmbientPlaying() || document.hidden) return;
  // Very quiet occasional ambience only while in the hero viewport
  if (window.scrollY > window.innerHeight * 0.85) return;
  playSfxFile('radio', 0.25);
}
