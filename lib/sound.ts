'use client';

const SOUND_PREF_KEY = 'bto_sound_pref';
const SOUND_VOLUME_KEY = 'bto_sound_volume';

// Primary Pixabay MP3 paths (verified HTTP 206 audio/mpeg on Vercel)
const AMBIENT_PRIMARY = '/audio/space-ambient.mp3';
// Existing local ambient loop fallback if primary MP3 fails to load
const AMBIENT_FALLBACK = '/assets/audio/ambient-space.wav';

const SFX_PATHS = {
  click: '/audio/ui-click.mp3',
  whoosh: '/audio/space-whoosh.mp3',
  beep: '/audio/hud-beep.mp3',
  radio: '/audio/radio-static.mp3',
} as const;

type SfxKey = keyof typeof SFX_PATHS;

const DEFAULT_VOLUME = 0.35;
const WHOOSH_COOLDOWN_MS = 3500;

let bgAudio: HTMLAudioElement | null = null;
let sfxCtx: AudioContext | null = null;
let fadeTimer: number | null = null;
let unlockBound = false;
let usedFallback = false;
let lastWhooshAt = 0;
let lastError: string | null = null;

const brokenSfx = new Set<SfxKey>();
const sfxPool = new Map<SfxKey, HTMLAudioElement>();
const playbackListeners = new Set<(playing: boolean) => void>();
const errorListeners = new Set<(err: string | null) => void>();

function notifyPlayback(playing: boolean) {
  playbackListeners.forEach((fn) => fn(playing));
}

function notifyError(err: string | null) {
  lastError = err;
  errorListeners.forEach((fn) => fn(err));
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

export function subscribeAudioError(listener: (err: string | null) => void): () => void {
  errorListeners.add(listener);
  listener(lastError);
  return () => {
    errorListeners.delete(listener);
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
    audio.preload = 'metadata';
    audio.volume = 0;

    audio.addEventListener('playing', () => {
      notifyError(null);
      notifyPlayback(audio.volume > 0);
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
        console.warn('[sound] space-ambient.mp3 failed to load, switching to fallback WAV');
        audio.src = AMBIENT_FALLBACK;
        audio.load();
        if (getSavedSoundPref() === 'on') {
          audio.play().catch((err) => {
            notifyError('Audio playback blocked — click Audio Off to retry.');
            console.warn('[sound] Fallback play failed:', err?.name || err);
            notifyPlayback(false);
          });
        }
      } else {
        const msg = 'Could not load ambient audio file.';
        console.warn('[sound]', msg, audio.src, audio.error?.message ?? '');
        notifyError(msg);
        notifyPlayback(false);
      }
    });

    bgAudio = audio;
  }
  return bgAudio;
}

export function preloadAmbientAudio() {
  getBgAudio();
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

export function startAmbientMusic(forceUnmuteZero = false) {
  ensureAudioContext();
  const audio = getBgAudio();
  if (!audio) return;
  clearFade();

  let target = getSavedVolume();
  if (target <= 0 && forceUnmuteZero) {
    target = DEFAULT_VOLUME;
    setSavedVolume(DEFAULT_VOLUME);
  }
  if (target <= 0) {
    notifyPlayback(false);
    return;
  }

  audio.muted = false;
  if (audio.volume <= 0) {
    audio.volume = Math.min(target, 0.08);
  }

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise
      .then(() => {
        notifyError(null);
        notifyPlayback(true);
        fadeTimer = window.setInterval(() => {
          if (!audio || audio.paused) return clearFade();
          const next = Math.min(target, audio.volume + 0.03);
          audio.volume = next;
          if (next >= target) clearFade();
        }, 60);
      })
      .catch((err) => {
        const errName = err?.name || 'Error';
        console.warn('[sound] Ambient playback rejected:', errName, err?.message || '');
        if (errName === 'NotSupportedError') {
          notifyError('Audio format not supported by this browser.');
        } else {
          notifyError(null);
          bindAudioUnlock();
        }
        notifyPlayback(false);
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
    const next = Math.max(0, audio.volume - 0.035);
    audio.volume = next;
    if (next <= 0.005) {
      clearFade();
      audio.volume = 0;
      audio.pause();
      notifyPlayback(false);
    }
  }, 40);
}

function playSfxFile(key: SfxKey, volumeFactor: number) {
  if (typeof window === 'undefined') return;
  if (getSavedSoundPref() !== 'on' || document.hidden) return;
  if (brokenSfx.has(key)) return;

  let el = sfxPool.get(key);
  if (!el) {
    el = new Audio(SFX_PATHS[key]);
    el.preload = 'metadata';
    // Only mark broken on an actual network/decode error — never on autoplay block
    el.addEventListener('error', () => {
      console.warn('[sound] SFX failed to load:', SFX_PATHS[key]);
      brokenSfx.add(key);
    });
    sfxPool.set(key, el);
  }

  const vol = Math.max(0, Math.min(1, getSavedVolume() * volumeFactor));
  if (vol <= 0) return;
  el.muted = false;
  el.volume = vol;
  try {
    el.currentTime = 0;
  } catch {
    // Ignore seek error before metadata loads
  }
  el.play().catch((err) => {
    // Do NOT blacklist valid MP3s when browser blocks autoplay before gesture
    const name = err?.name || '';
    if (name !== 'NotAllowedError' && name !== 'AbortError') {
      console.warn('[sound] SFX playback error:', key, name);
    }
  });
}

export function playPlanetHoverSound() {
  // Intentionally silent on hover
}

export function playPlanetClickSound() {
  playSfxFile('beep', 0.85);
}

export function playCaseStudyOpenSound() {
  playSfxFile('click', 0.8);
}

export function playCaseStudyCloseSound() {
  playSfxFile('click', 0.65);
}

export function playSectionChangeSound() {
  const now = Date.now();
  if (now - lastWhooshAt < WHOOSH_COOLDOWN_MS) return;
  lastWhooshAt = now;
  playSfxFile('whoosh', 0.55);
}

export function playRadioStaticSound() {
  if (typeof window === 'undefined') return;
  if (!isAmbientPlaying() || document.hidden) return;
  if (window.scrollY > window.innerHeight * 0.85) return;
  playSfxFile('radio', 0.25);
}
