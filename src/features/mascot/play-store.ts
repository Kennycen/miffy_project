import { z } from 'zod';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { dayKey } from '@/features/stats/aggregate';
import { persistOptions } from '@/lib/storage/persist';
import { MAX_CATCHES_PER_DAY } from './surprise';

export const PLAY_KEY = 'mochi-play';

const playSchema = z.object({
  catchDay: z.string().optional(),
  catchesToday: z.number().int().min(0),
});
type PlayState = z.infer<typeof playSchema>;

interface PlayActions {
  /** Count a peekaboo catch; false (no star) once today's cap is reached. */
  recordCatch: (now: number) => boolean;
  canCatch: (now: number) => boolean;
}

export const usePlayStore = create<PlayState & PlayActions>()(
  persist(
    (set, get) => {
      const caughtToday = (now: number) => {
        const s = get();
        return s.catchDay === dayKey(now) ? s.catchesToday : 0;
      };
      return {
        catchDay: undefined,
        catchesToday: 0,
        canCatch: (now) => caughtToday(now) < MAX_CATCHES_PER_DAY,
        recordCatch: (now) => {
          const count = caughtToday(now);
          if (count >= MAX_CATCHES_PER_DAY) return false;
          set({ catchDay: dayKey(now), catchesToday: count + 1 });
          return true;
        },
      };
    },
    {
      ...persistOptions<PlayState & PlayActions, PlayState>({
        name: PLAY_KEY,
        version: 1,
        schema: playSchema,
        partialize: ({ catchDay, catchesToday }) => ({ catchDay, catchesToday }),
      }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
