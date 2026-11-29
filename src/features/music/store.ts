import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions } from '@/lib/storage/persist';
import { musicStateSchema, type MusicState } from './schema';

export type MusicStore = MusicState & { update: (patch: Partial<MusicState>) => void };

export const useMusicStore = create<MusicStore>()(
  persist(
    (set) => ({
      source: 'off',
      focusPlaylist: '',
      breakPlaylist: '',
      youtubeUrl: '',
      autoSwitch: true,
      pauseWithTimer: true,
      update: (patch) => set(patch),
    }),
    {
      ...persistOptions<MusicStore, MusicState>({
        name: 'miffy-music',
        version: 1,
        schema: musicStateSchema,
        partialize: ({ source, focusPlaylist, breakPlaylist, youtubeUrl, autoSwitch, pauseWithTimer }) => ({
          source,
          focusPlaylist,
          breakPlaylist,
          youtubeUrl,
          autoSwitch,
          pauseWithTimer,
        }),
      }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
