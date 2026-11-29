'use client';

import { create } from 'zustand';
import { useSettingsStore } from '@/features/settings/store';
import { useStatsStore } from '@/features/stats/store';
import { useTasksStore } from '@/features/tasks/store';
import { useTimerStore } from '@/features/timer/store';
import { useRoomStore } from '@/features/room/store';
import { useExamStore } from '@/features/exam/store';
import { useMusicStore } from '@/features/music/store';
import { useOnboardingStore } from '@/features/onboarding/store';
import { usePlayStore } from '@/features/mascot/play-store';
import { useAskStore } from '@/features/ask/store';

/** Flips to true once every persisted store has loaded from localStorage. */
export const useAppReady = create<{ ready: boolean }>(() => ({ ready: false }));

let started = false;

export async function hydrateStores(): Promise<void> {
  if (started) return;
  started = true;
  await Promise.all([
    useSettingsStore.persist.rehydrate(),
    useTasksStore.persist.rehydrate(),
    useStatsStore.persist.rehydrate(),
    useRoomStore.persist.rehydrate(),
    useExamStore.persist.rehydrate(),
    useMusicStore.persist.rehydrate(),
    useOnboardingStore.persist.rehydrate(),
    usePlayStore.persist.rehydrate(),
    useAskStore.persist.rehydrate(),
  ]);
  // timer last: completing a session on load needs settings, tasks and stats
  await useTimerStore.persist.rehydrate();
  useTimerStore.getState().tick();
  useAppReady.setState({ ready: true });
}
