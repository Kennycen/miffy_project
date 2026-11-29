'use client';

import { useSettingsStore } from '@/features/settings/store';
import { getCompanion, type Companion } from './companions';

/** The companion the user picked in Settings. Stateful UI renders after hydration, so this never flickers. */
export function useCompanion(): Companion {
  return getCompanion(useSettingsStore((s) => s.companion));
}

/** Same, for event handlers and stores (outside React render). */
export function currentCompanion(): Companion {
  return getCompanion(useSettingsStore.getState().companion);
}
