/**
 * Soft synthesized bell chime via Web Audio (no audio files needed in Phase 1;
 * Phase 2 swaps this for Howler-based chimes). Browsers only allow audio after
 * a user gesture, so call `unlockAudio()` from a click handler first.
 */
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  return ctx;
}

export function unlockAudio(): void {
  const c = getCtx();
  if (c && c.state === 'suspended') void c.resume();
}

export function playChime(volume = 0.6): void {
  const c = getCtx();
  if (!c || c.state !== 'running') return;
  const master = c.createGain();
  master.gain.value = Math.min(1, Math.max(0, volume)) * 0.35;
  master.connect(c.destination);
  // a gentle three-note arpeggio (C6, E6, G6) with bell-like decay
  [1046.5, 1318.5, 1568].forEach((freq, i) => {
    const t0 = c.currentTime + i * 0.16;
    for (const [mult, amp] of [
      [1, 1],
      [2.01, 0.25],
    ] as const) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * mult;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(amp, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
      osc.connect(g).connect(master);
      osc.start(t0);
      osc.stop(t0 + 1.5);
    }
  });
}
