'use client';

import { useEffect, useRef, useState } from 'react';
import { pickMessage } from '@/features/mascot/state';
import { useMascotStore } from '@/features/mascot/store';
import { STARS_DAILY_GOAL } from '@/features/room/items';
import { useRoomStore } from '@/features/room/store';
import { useSettingsStore } from '@/features/settings/store';
import { completedFocusToday, dayKey } from '@/features/stats/aggregate';
import { useStatsStore } from '@/features/stats/store';
import { MODE_LABEL } from '@/features/timer/engine';
import { useTimerStore } from '@/features/timer/store';
import { useTimerTicker } from '@/features/timer/use-timer';
import { playChime } from '@/lib/audio/audio-manager';
import { notify } from '@/lib/notifications';

/**
 * App-wide reactions to session events, so they work on every page: ticking, chime,
 * notification, screen-reader announcement, mascot reaction, daily-goal bonus.
 */
export function SessionEffects() {
  useTimerTicker();
  const signal = useTimerStore((s) => s.signal);
  const [announcement, setAnnouncement] = useState('');
  const lastSeq = useRef(signal?.seq ?? 0);

  useEffect(() => {
    if (!signal || signal.seq === lastSeq.current) return;
    lastSeq.current = signal.seq;
    const { event } = signal;
    const now = Date.now();
    const settings = useSettingsStore.getState();
    const mascot = useMascotStore.getState();

    if (event.kind === 'completed') {
      const next = MODE_LABEL[useTimerStore.getState().mode];
      const title = event.mode === 'focus' ? 'Focus session complete! ♡' : 'Break’s over!';
      const body = event.mode === 'focus' ? `Time for a ${next.toLowerCase()}.` : 'Ready for another focus session?';
      if (settings.sound.enabled) playChime(settings.sound.chime, settings.sound.master, settings.sound.ducking);
      if (settings.notifications) notify(title, body);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- announcing an external timer event
      setAnnouncement(`${title} ${body}`);

      if (event.mode === 'focus') {
        const stats = useStatsStore.getState();
        const today = dayKey(now);
        const minutes = completedFocusToday(stats.sessions, now).reduce((m, s) => m + s.durationMs / 60_000, 0);
        const goal = settings.dailyGoalMinutes;
        if (goal > 0 && minutes >= goal && stats.lastGoalDay !== today) {
          stats.markGoal(today);
          useRoomStore.getState().earn(STARS_DAILY_GOAL);
          mascot.celebrate(now, 6000, `Daily goal reached! +${STARS_DAILY_GOAL}★ ♡`);
          setAnnouncement(`${title} Daily goal reached!`);
        } else {
          mascot.celebrate(now);
        }
      }
    } else if (event.kind === 'abandoned' && event.mode === 'focus') {
      mascot.say(pickMessage('abandoned', 0, undefined, useSettingsStore.getState().companion), now);
    }
  }, [signal]);

  return (
    <p className="sr-only" role="status" aria-live="assertive" data-testid="announcer">
      {announcement}
    </p>
  );
}
