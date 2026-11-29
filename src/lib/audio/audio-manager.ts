import { Howl, Howler } from 'howler';

/**
 * Thin Howler wrapper: looping ambient channels with per-channel + master volume,
 * fades, chimes, and ducking. Browser-only; every function is a no-op on the server.
 * Audio may only start after a user gesture, so call `unlockAudio()` from a handler.
 */
const FADE_MS = 600;
const DUCK_LEVEL = 0.3;
const DUCK_MS = 2600;

const loops = new Map<string, Howl>();
const chimes = new Map<string, Howl>();
let mix: Record<string, number> = {};
let master = 0.6;
let duck = 1;
let duckTimer: ReturnType<typeof setTimeout> | undefined;

const isBrowser = () => typeof window !== 'undefined';

function loop(id: string): Howl {
  let h = loops.get(id);
  if (!h) {
    h = new Howl({ src: [`/audio/${id}.wav`], loop: true, volume: 0, preload: true });
    loops.set(id, h);
  }
  return h;
}

function target(id: string): number {
  return Math.min(1, Math.max(0, (mix[id] ?? 0) * master * duck));
}

function sync(id: string): void {
  const h = loop(id);
  const to = target(id);
  if (to > 0) {
    if (!h.playing()) {
      h.volume(0);
      h.play();
    }
    h.fade(h.volume(), to, FADE_MS);
  } else if (h.playing()) {
    h.fade(h.volume(), 0, FADE_MS);
    h.once('fade', () => {
      if (target(id) === 0) h.pause();
    });
  }
}

export function audioUnlocked(): boolean {
  return isBrowser() && Howler.ctx?.state === 'running';
}

/** Call from a click/keydown handler: resumes the AudioContext. */
export function unlockAudio(): void {
  if (!isBrowser()) return;
  const ctx = Howler.ctx;
  if (ctx && ctx.state !== 'running') void ctx.resume();
}

/** Apply a full mix (channel → 0..1) at a master volume. Channels not listed fade out. */
export function applyMix(next: Record<string, number>, nextMaster: number, enabled = true): void {
  if (!isBrowser()) return;
  const ids = new Set([...Object.keys(mix), ...Object.keys(next)]);
  mix = enabled ? { ...next } : {};
  master = nextMaster;
  ids.forEach((id) => {
    if (loops.has(id) || (mix[id] ?? 0) > 0) sync(id);
  });
}

/** Play a session-end chime; optionally duck the ambient mix while it rings. */
export function playChime(kind: string, volume: number, ducking: boolean): void {
  if (!isBrowser()) return;
  let h = chimes.get(kind);
  if (!h) {
    h = new Howl({ src: [`/audio/chime-${kind}.wav`], preload: true });
    chimes.set(kind, h);
  }
  h.volume(Math.min(1, Math.max(0, volume)));
  h.play();
  if (ducking && Object.values(mix).some((v) => v > 0)) {
    clearTimeout(duckTimer);
    duck = DUCK_LEVEL;
    Object.keys(mix).forEach(sync);
    duckTimer = setTimeout(() => {
      duck = 1;
      Object.keys(mix).forEach(sync);
    }, DUCK_MS);
  }
}
