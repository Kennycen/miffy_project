import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions } from '@/lib/storage/persist';
import { settingsSchema, type Settings, type Theme } from '@/features/settings/schema';
import type { Durations } from '@/features/timer/engine';

export const SETTINGS_KEY = 'mochi-settings';

export const PRESETS: { id: string; label: string; durations: Durations }[] = [
  { id: 'classic', label: '25 / 5 / 15', durations: { focus: 25, short: 5, long: 15 } },
  { id: 'deep', label: '50 / 10 / 20', durations: { focus: 50, short: 10, long: 20 } },
  { id: 'marathon', label: '90 / 20 / 30', durations: { focus: 90, short: 20, long: 30 } },
];

export const defaultSettings: Settings = {
  theme: 'strawberry',
  durations: { focus: 25, short: 5, long: 15 },
  longBreakEvery: 4,
  autoStartNext: false,
  sound: { enabled: true, master: 0.6, channels: {} },
  notifications: false,
  dailyGoalMinutes: 120,
};

interface SettingsActions {
  update: (patch: Partial<Settings>) => void;
  setTheme: (theme: Theme) => void;
  setDurations: (patch: Partial<Durations>) => void;
}

export type SettingsStore = Settings & SettingsActions;

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,
      update: (patch) => set(patch),
      setTheme: (theme) => set({ theme }),
      setDurations: (patch) => set((s) => ({ durations: { ...s.durations, ...patch } })),
    }),
    {
      ...persistOptions<SettingsStore, Settings>({
        name: SETTINGS_KEY,
        version: 1,
        schema: settingsSchema,
        partialize: ({ theme, durations, longBreakEvery, autoStartNext, sound, notifications, dailyGoalMinutes }) => ({
          theme,
          durations,
          longBreakEvery,
          autoStartNext,
          sound,
          notifications,
          dailyGoalMinutes,
        }),
      }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export function timerConfig() {
  const { durations, longBreakEvery } = useSettingsStore.getState();
  return { durations, longBreakEvery };
}
