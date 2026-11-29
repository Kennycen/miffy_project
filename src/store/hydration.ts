'use client';

import { create } from 'zustand';
import { useSettingsStore } from './useSettingsStore';
import { useStatsStore } from './useStatsStore';
import { useTasksStore } from './useTasksStore';
import { useTimerStore } from './useTimerStore';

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
  ]);
  // timer last: completing a session on load needs settings, tasks and stats
  await useTimerStore.persist.rehydrate();
  useTimerStore.getState().tick();
  useAppReady.setState({ ready: true });
}
