import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions } from '@/lib/storage/persist';
import { timerStateSchema } from './schema';
import * as engine from '@/features/timer/engine';
import type { Mode, SessionEvent, TimerState } from '@/features/timer/engine';
import { timerConfig, useSettingsStore } from '@/features/settings/store';
import { useStatsStore } from '@/features/stats/store';
import { useTasksStore } from '@/features/tasks/store';
import { STARS_PER_SESSION } from '@/features/room/items';
import { useRoomStore } from '@/features/room/store';

/** The most recent session event, for UI side effects (chime, mascot, messages). */
export interface TimerSignal {
  seq: number;
  event: SessionEvent;
}

interface TimerActions {
  start: () => void;
  pause: () => void;
  toggle: () => void;
  reset: () => void;
  skip: () => void;
  setMode: (mode: Mode) => void;
  setActiveTask: (id: string | undefined) => void;
  tick: (now?: number) => void;
}

export type TimerStore = TimerState & { signal: TimerSignal | null } & TimerActions;

function pick(s: TimerStore): TimerState {
  const { mode, status, endsAt, remainingMs, startedAt, cycleCount, activeTaskId } = s;
  return { mode, status, endsAt, remainingMs, startedAt, cycleCount, activeTaskId };
}

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => {
      const apply = (result: { state: TimerState; event: SessionEvent | null }) => {
        const { event } = result;
        if (event) {
          useStatsStore.getState().log(event);
          if (event.kind === 'completed' && event.mode === 'focus') {
            useRoomStore.getState().earn(STARS_PER_SESSION);
            if (event.taskId) useTasksStore.getState().logSession(event.taskId);
          }
        }
        set({
          ...result.state,
          // clear optional fields the new state omits
          endsAt: result.state.endsAt,
          remainingMs: result.state.remainingMs,
          startedAt: result.state.startedAt,
          signal: event ? { seq: (get().signal?.seq ?? 0) + 1, event } : get().signal,
        });
      };
      return {
        ...engine.initialTimerState,
        signal: null,
        start: () => set(engine.start(pick(get()), Date.now(), timerConfig())),
        pause: () => set(engine.pause(pick(get()), Date.now())),
        toggle: () => (get().status === 'running' ? get().pause() : get().start()),
        reset: () => apply(engine.reset(pick(get()), Date.now(), timerConfig())),
        skip: () => apply(engine.skip(pick(get()), Date.now(), timerConfig())),
        setMode: (mode) => apply(engine.setMode(pick(get()), mode, Date.now(), timerConfig())),
        setActiveTask: (id) => set({ activeTaskId: id }),
        tick: (now = Date.now()) => {
          const s = get();
          if (s.status !== 'running') return;
          const { autoStartNext } = useSettingsStore.getState();
          // loop in case several sessions elapsed while the tab was closed (auto-start)
          let state = pick(s);
          for (let i = 0; i < 8; i++) {
            const result = engine.tick(state, now, timerConfig(), autoStartNext);
            if (!result.event) break;
            apply(result);
            state = pick(get());
          }
        },
      };
    },
    {
      ...persistOptions<TimerStore, TimerState>({
        name: 'mochi-timer',
        version: 1,
        schema: timerStateSchema,
        partialize: pick,
      }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
