import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions } from '@/lib/storage/persist';
import { statsStateSchema, type SessionLog } from './schema';
import type { SessionEvent } from '@/features/timer/engine';

interface StatsState {
  sessions: SessionLog[];
  /** local yyyy-mm-dd of the last "hello" wave from Miffy */
  lastWaveDay?: string;
  /** local yyyy-mm-dd when the daily goal was last reached */
  lastGoalDay?: string;
}

interface StatsActions {
  log: (event: SessionEvent) => void;
  markWaved: (day: string) => void;
  markGoal: (day: string) => void;
}

export type StatsStore = StatsState & StatsActions;

/** Sessions shorter than this are not worth recording when abandoned or skipped. */
const MIN_LOGGED_MS = 5_000;

export { completedFocusToday, dayKey } from './aggregate';

export const useStatsStore = create<StatsStore>()(
  persist(
    (set) => ({
      sessions: [],
      log: (e) => {
        if (e.kind !== 'completed' && e.durationMs < MIN_LOGGED_MS) return;
        const entry: SessionLog = {
          id: crypto.randomUUID(),
          taskId: e.taskId,
          mode: e.mode,
          startedAt: e.startedAt,
          durationMs: Math.round(e.durationMs),
          completed: e.kind === 'completed',
          outcome: e.kind,
        };
        set((s) => ({ sessions: [...s.sessions, entry] }));
      },
      markWaved: (day) => set({ lastWaveDay: day }),
      markGoal: (day) => set({ lastGoalDay: day }),
    }),
    {
      ...persistOptions<StatsStore, StatsState>({
        name: 'miffy-stats',
        version: 1,
        schema: statsStateSchema,
        partialize: ({ sessions, lastWaveDay, lastGoalDay }) => ({ sessions, lastWaveDay, lastGoalDay }),
      }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
