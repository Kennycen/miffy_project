'use client';

import { useEffect } from 'react';
import { useSettingsStore } from '@/features/settings/store';
import { fetchEnabled, fetchLines } from './client';
import { contextKey, shouldFetchLines } from './context';
import { readStudyContext } from './read-context';
import { useAskStore } from './store';

/**
 * Batch-written bubble lines: when `trigger` changes (a focus session starts, the task changes),
 * ask Gemini for one small batch that fits the study context, unless the cached batch still fits.
 * `null` means "not now". Costs about 5–15 requests a day; failures keep the built-in lines.
 */
export function useSmartLines(trigger: string | null) {
  const enabled = useAskStore((s) => s.enabled);
  const on = useSettingsStore((s) => s.smartLines);
  const companion = useSettingsStore((s) => s.companion);
  useEffect(() => {
    if (!enabled || !on || trigger === null) return;
    const now = Date.now();
    const ctx = readStudyContext(now);
    const key = contextKey(ctx, companion);
    const { lines, lastLinesRequestAt } = useAskStore.getState();
    if (!shouldFetchLines(lines, key, lastLinesRequestAt, now)) return;
    useAskStore.setState({ lastLinesRequestAt: now });
    void fetchLines(ctx, companion).then((batch) => {
      if (batch) useAskStore.getState().setLines({ contextKey: key, createdAt: now, lines: batch });
    });
  }, [enabled, on, trigger, companion]);
}

/** Asks the server once whether Gemini is set up. */
export function useAskStatus() {
  const enabled = useAskStore((s) => s.enabled);
  useEffect(() => {
    if (enabled !== null) return;
    let alive = true;
    void fetchEnabled().then((ok) => {
      if (alive) useAskStore.setState({ enabled: ok });
    });
    return () => {
      alive = false;
    };
  }, [enabled]);
}
