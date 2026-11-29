import { z } from 'zod';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { persistOptions } from '@/lib/storage/persist';

const schema = z.object({ done: z.boolean() });
type OnboardingState = z.infer<typeof schema>;
type OnboardingStore = OnboardingState & { finish: () => void; restart: () => void };

export const useOnboardingStore = create<OnboardingStore>()(
  persist((set) => ({ done: false, finish: () => set({ done: true }), restart: () => set({ done: false }) }), {
    ...persistOptions<OnboardingStore, OnboardingState>({
      name: 'mochi-onboarding',
      version: 1,
      schema,
      partialize: ({ done }) => ({ done }),
    }),
    storage: createJSONStorage(() => localStorage),
  }),
);
