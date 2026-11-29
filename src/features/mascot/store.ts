import { create } from 'zustand';

/** Short-lived mascot reactions (not persisted): celebrate hops, hello waves, one-off lines. */
interface MascotUi {
  celebrateUntil: number;
  waveUntil: number;
  override: { text: string; until: number } | null;
  /** when the last reaction started; lets views re-evaluate time without reading the clock in render */
  at: number;
  celebrate: (now: number, ms?: number, text?: string) => void;
  wave: (now: number, ms?: number) => void;
  say: (text: string, now: number, ms?: number) => void;
}

export const useMascotStore = create<MascotUi>()((set) => ({
  celebrateUntil: 0,
  waveUntil: 0,
  override: null,
  at: 0,
  celebrate: (now, ms = 4500, text) =>
    set({ at: now, celebrateUntil: now + ms, override: text ? { text, until: now + ms + 3000 } : null }),
  wave: (now, ms = 4000) => set({ at: now, waveUntil: now + ms }),
  say: (text, now, ms = 8000) => set({ at: now, override: { text, until: now + ms } }),
}));
