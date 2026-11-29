'use client';

import { useEffect, type ReactNode } from 'react';
import { hydrateStores, useAppReady } from '@/store/hydration';
import { useSettingsStore } from '@/store/useSettingsStore';

/** Loads persisted state after mount and keeps <html data-theme> in sync. */
export function AppProviders({ children }: { children: ReactNode }) {
  const ready = useAppReady((s) => s.ready);
  const theme = useSettingsStore((s) => s.theme);

  useEffect(() => {
    void hydrateStores();
  }, []);

  useEffect(() => {
    // before hydration the store holds the default theme; the inline head script already applied the saved one
    if (ready) document.documentElement.dataset.theme = theme;
  }, [ready, theme]);

  return children;
}
