import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions, type MigrationMap } from '@/lib/storage/persist';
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
  sound: { enabled: true, master: 0.6, channels: {}, chime: 'bell', ducking: true },
  notifications: false,
  dailyGoalMinutes: 120,
  surprises: 'sometimes',
  smartLines: true,
};

export const SETTINGS_VERSION = 4;

/** Keyed by the version each step upgrades from. */
export const SETTINGS_MIGRATIONS: MigrationMap = {
  // v1 → v2: chime choice + ducking (Phase 2)
  1: (s) => {
    const state = s as Omit<Settings, 'sound'> & { sound: Partial<Settings['sound']> };
    return { ...state, sound: { chime: 'bell', ducking: true, ...state.sound } };
  },
  // v2 → v3: surprise pop-ups (Mochi playtime)
  2: (s) => ({ surprises: 'sometimes', ...(s as object) }),
  // v3 → v4: Gemini smart lines (Ask Mochi)
  3: (s) => ({ smartLines: true, ...(s as object) }),
};

interface SettingsActions {
  update: (patch: Partial<Settings>) => void;
  setTheme: (theme: Theme) => void;
  setDurations: (patch: Partial<Durations>) => void;
  setChannel: (id: string, volume: number) => void;
  setMix: (channels: Record<string, number>) => void;
}

export type SettingsStore = Settings & SettingsActions;

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,
      update: (patch) => set(patch),
      setTheme: (theme) => set({ theme }),
      setDurations: (patch) => set((s) => ({ durations: { ...s.durations, ...patch } })),
      setChannel: (id, volume) =>
        set((s) => ({
          sound: { ...s.sound, channels: { ...s.sound.channels, [id]: Math.min(1, Math.max(0, volume)) } },
        })),
      setMix: (channels) => set((s) => ({ sound: { ...s.sound, channels: { ...channels } } })),
    }),
    {
      ...persistOptions<SettingsStore, Settings>({
        name: SETTINGS_KEY,
        version: SETTINGS_VERSION,
        migrations: SETTINGS_MIGRATIONS,
        schema: settingsSchema,
        partialize: ({
          theme,
          durations,
          longBreakEvery,
          autoStartNext,
          sound,
          notifications,
          dailyGoalMinutes,
          surprises,
          smartLines,
        }) => ({
          theme,
          durations,
          longBreakEvery,
          autoStartNext,
          sound,
          notifications,
          dailyGoalMinutes,
          surprises,
          smartLines,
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
