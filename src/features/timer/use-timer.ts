'use client';

import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useSettingsStore } from '@/features/settings/store';
import { useTimerStore } from './store';
import { formatClock, getProgress, getRemaining, MODE_LABEL } from './engine';
import { getCompanion } from '@/features/mascot/companions';
import { APP_NAME } from '@/lib/brand';

const TICK_MS = 250;

function useTimerState() {
  return useTimerStore(
    useShallow((s) => ({
      mode: s.mode,
      status: s.status,
      endsAt: s.endsAt,
      remainingMs: s.remainingMs,
      startedAt: s.startedAt,
      cycleCount: s.cycleCount,
      activeTaskId: s.activeTaskId,
    })),
  );
}

/** Re-renders every 250ms while running (and on tab focus); returns the current time. */
function useNow(running: boolean, endsAt: number | undefined): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const step = () => setNow(Date.now());
    step();
    if (!running) return;
    const id = window.setInterval(step, TICK_MS);
    const onVisible = () => document.visibilityState === 'visible' && step();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [running, endsAt]);
  return now;
}

/**
 * App-wide driver. Mount ONCE (in app providers): advances the store so sessions complete
 * on any page, and keeps the document title in sync.
 */
export function useTimerTicker(): void {
  const timer = useTimerState();
  const config = useSettingsStore(useShallow((s) => ({ durations: s.durations, longBreakEvery: s.longBreakEvery })));
  const now = useNow(timer.status === 'running', timer.endsAt);

  useEffect(() => {
    useTimerStore.getState().tick(now);
  }, [now]);

  const clock = formatClock(getRemaining(timer, now, config));
  const emoji = useSettingsStore((s) => getCompanion(s.companion).emoji);
  useEffect(() => {
    document.title =
      timer.status === 'idle'
        ? `${APP_NAME} ♡`
        : `${emoji} ${clock} ${MODE_LABEL[timer.mode]}${timer.status === 'paused' ? ' (paused)' : ''}`;
  }, [clock, timer.mode, timer.status, emoji]);
}

/** Display values for timer UI. Safe to use in many components. */
export function useTimer() {
  const timer = useTimerState();
  const config = useSettingsStore(useShallow((s) => ({ durations: s.durations, longBreakEvery: s.longBreakEvery })));
  const now = useNow(timer.status === 'running', timer.endsAt);
  const remaining = getRemaining(timer, now, config);
  return {
    ...timer,
    now,
    remaining,
    progress: getProgress(timer, now, config),
    clock: formatClock(remaining),
    config,
  };
}
