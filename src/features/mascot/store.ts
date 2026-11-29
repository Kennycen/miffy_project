import { create } from 'zustand';
import { useSettingsStore } from '@/features/settings/store';
import { pickMessage } from './state';

const picked = () => useSettingsStore.getState().companion;

const HAPPY_MS = 1500;
const MUNCH_MS = 3000;
const TICKLE_PETS = 5;
const TICKLE_WINDOW_MS = 4000;

/** Short-lived mascot reactions (not persisted): celebrate hops, hello waves, one-off lines. */
interface MascotUi {
  celebrateUntil: number;
  waveUntil: number;
  happyUntil: number;
  munchUntil: number;
  /** recent pet times, for the tickle combo */
  pets: number[];
  override: { text: string; until: number } | null;
  /** when the last reaction started; lets views re-evaluate time without reading the clock in render */
  at: number;
  celebrate: (now: number, ms?: number, text?: string) => void;
  wave: (now: number, ms?: number) => void;
  say: (text: string, now: number, ms?: number) => void;
  /** One pet: happy for a moment; five quick pets tickle her into a celebration. */
  pet: (now: number) => 'happy' | 'tickle';
  /** The companion munches their treat (the star is spent by the caller). */
  feed: (now: number) => void;
}

export const useMascotStore = create<MascotUi>()((set, get) => ({
  celebrateUntil: 0,
  waveUntil: 0,
  happyUntil: 0,
  munchUntil: 0,
  pets: [],
  override: null,
  at: 0,
  celebrate: (now, ms = 4500, text) =>
    set({ at: now, celebrateUntil: now + ms, override: text ? { text, until: now + ms + 3000 } : null }),
  wave: (now, ms = 4000) => set({ at: now, waveUntil: now + ms }),
  say: (text, now, ms = 8000) => set({ at: now, override: { text, until: now + ms } }),
  pet: (now) => {
    const pets = [...get().pets.filter((t) => now - t < TICKLE_WINDOW_MS), now];
    if (pets.length >= TICKLE_PETS) {
      get().celebrate(now, 2000, pickMessage('tickle', 0, undefined, picked()));
      set({ pets: [] });
      return 'tickle';
    }
    set({
      at: now,
      pets,
      happyUntil: now + HAPPY_MS,
      override: { text: pickMessage('pet', pets.length + now / 1000, undefined, picked()), until: now + 3000 },
    });
    return 'happy';
  },
  feed: (now) =>
    set({
      at: now,
      happyUntil: 0,
      munchUntil: now + MUNCH_MS,
      override: { text: pickMessage('treat', now / 1000, undefined, picked()), until: now + MUNCH_MS + 2000 },
    }),
}));
