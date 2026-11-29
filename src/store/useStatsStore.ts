import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions } from '@/lib/storage/migrations';
import { statsStateSchema, type SessionLog } from '@/lib/storage/schema';
import type { SessionEvent } from '@/lib/timer/engine';

interface StatsState {
  sessions: SessionLog[];
  /** local yyyy-mm-dd of the last "hello" wave from Mochi */
  lastWaveDay?: string;
}

interface StatsActions {
  log: (event: SessionEvent) => void;
  markWaved: (day: string) => void;
}

export type StatsStore = StatsState & StatsActions;

/** Sessions shorter than this are not worth recording when abandoned or skipped. */
const MIN_LOGGED_MS = 5_000;

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Completed focus sessions that started on the same local day as `now`. */
export function completedFocusToday(sessions: SessionLog[], now: number): SessionLog[] {
  const today = dayKey(now);
  return sessions.filter((s) => s.mode === 'focus' && s.completed && dayKey(s.startedAt) === today);
}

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
    }),
    {
      ...persistOptions<StatsStore, StatsState>({
        name: 'mochi-stats',
        version: 1,
        schema: statsStateSchema,
        partialize: ({ sessions, lastWaveDay }) => ({ sessions, lastWaveDay }),
      }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
