'use client';

import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useSettingsStore } from '@/features/settings/store';
import { useTimerStore } from '@/features/timer/store';
import { formatClock, getProgress, getRemaining, MODE_LABEL } from './engine';

const TICK_MS = 250;

/**
 * Drives the timer: ticks the store while running (and immediately when the
 * tab becomes visible again), keeps the document title in sync, and returns
 * derived display values. Mount once.
 */
export function useTimer() {
  const timer = useTimerStore(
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
  const config = useSettingsStore(useShallow((s) => ({ durations: s.durations, longBreakEvery: s.longBreakEvery })));
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const step = () => {
      const t = Date.now();
      useTimerStore.getState().tick(t);
      setNow(t);
    };
    step();
    if (timer.status !== 'running') return;
    const id = window.setInterval(step, TICK_MS);
    const onVisible = () => document.visibilityState === 'visible' && step();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [timer.status, timer.endsAt]);

  const remaining = getRemaining(timer, now, config);
  const progress = getProgress(timer, now, config);
  const clock = formatClock(remaining);

  useEffect(() => {
    document.title =
      timer.status === 'idle'
        ? 'Mochi Study ♡'
        : `🐰 ${clock} ${MODE_LABEL[timer.mode]}${timer.status === 'paused' ? ' (paused)' : ''}`;
  }, [clock, timer.mode, timer.status]);

  return { ...timer, now, remaining, progress, clock, config };
}
