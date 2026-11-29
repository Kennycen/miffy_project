'use client';

import { useEffect, type ReactNode } from 'react';
import { AudioSync } from '@/features/sound/components/audio-sync';
import { useSettingsStore } from '@/features/settings/store';
import { AppHeader } from './app-header';
import { AskEffects } from './ask-effects';
import { hydrateStores, useAppReady } from './hydrate-stores';
import { MochiSurprise } from '@/features/mascot/components/mochi-surprise';
import { Onboarding } from '@/features/onboarding/components/onboarding';
import { SessionEffects } from './session-effects';
import { ShortcutsHelp } from './shortcuts-help';
import { CHARACTER } from '@/features/mascot/character';

/**
 * Loads persisted state after mount, then renders the app shell. Everything below
 * depends on localStorage, so nothing stateful renders until hydration finishes
 * (server and first client render show the same loading line).
 */
export function AppProviders({ children }: { children: ReactNode }) {
  const ready = useAppReady((s) => s.ready);
  const theme = useSettingsStore((s) => s.theme);

  useEffect(() => {
    void hydrateStores();
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' });
    }
  }, []);

  useEffect(() => {
    // before hydration the store holds the default theme; the inline head script already applied the saved one
    if (ready) document.documentElement.dataset.theme = theme;
  }, [ready, theme]);

  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <p className="animate-float font-pixel text-lg text-text-soft">{CHARACTER.name.toLowerCase()} is waking up…</p>
      </div>
    );
  }
  return (
    <>
      <AppHeader />
      {children}
      <footer className="mx-auto flex w-full max-w-6xl flex-wrap justify-center gap-x-4 gap-y-1 px-4 pb-8 text-base text-text-soft">
        <span>Space starts or pauses, S skips, R resets.</span>
        <ShortcutsHelp />
      </footer>
      <Onboarding />
      <SessionEffects />
      <AskEffects />
      <MochiSurprise />
      <AudioSync />
    </>
  );
}
