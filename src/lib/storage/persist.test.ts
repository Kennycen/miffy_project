import { describe, expect, it } from 'vitest';
import { runMigrations } from '@/lib/storage/persist';
import { defaultSettings, SETTINGS_KEY, useSettingsStore } from '@/features/settings/store';
import { useTimerStore } from '@/features/timer/store';
import { useStatsStore } from '@/features/stats/store';

describe('persistence', () => {
  it('runs migrations in order', () => {
    const out = runMigrations({ a: 1 }, 1, 3, {
      1: (s) => ({ ...(s as object), b: 2 }),
      2: (s) => ({ ...(s as object), c: 3 }),
    });
    expect(out).toEqual({ a: 1, b: 2, c: 3 });
  });

  it('loads valid saved settings', async () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ state: { ...defaultSettings, theme: 'matcha' }, version: 1 }));
    await useSettingsStore.persist.rehydrate();
    expect(useSettingsStore.getState().theme).toBe('matcha');
  });

  it('backs up corrupt data and falls back to defaults', async () => {
    useSettingsStore.setState({ theme: 'strawberry' });
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ state: { theme: 'neon-goth', durations: 'lol' }, version: 1 }));
    await useSettingsStore.persist.rehydrate();
    expect(useSettingsStore.getState().theme).toBe('strawberry');
    const backups = Object.keys(localStorage).filter((k) => k.startsWith(`${SETTINGS_KEY}:backup:`));
    expect(backups).toHaveLength(1);
  });

  it('a running session survives a reload', async () => {
    const endsAt = Date.now() + 10 * 60_000;
    localStorage.setItem(
      'mochi-timer',
      JSON.stringify({
        state: { mode: 'focus', status: 'running', endsAt, startedAt: Date.now(), cycleCount: 2 },
        version: 1,
      }),
    );
    await useTimerStore.persist.rehydrate();
    expect(useTimerStore.getState()).toMatchObject({ status: 'running', endsAt, cycleCount: 2 });
  });

  it('a session that ended while the tab was closed completes on load and is logged', async () => {
    useStatsStore.setState({ sessions: [] });
    useSettingsStore.setState({ ...defaultSettings });
    const startedAt = Date.now() - 30 * 60_000;
    localStorage.setItem(
      'mochi-timer',
      JSON.stringify({
        state: { mode: 'focus', status: 'running', endsAt: startedAt + 25 * 60_000, startedAt, cycleCount: 0 },
        version: 1,
      }),
    );
    await useTimerStore.persist.rehydrate();
    useTimerStore.getState().tick();
    expect(useTimerStore.getState()).toMatchObject({ mode: 'short', status: 'idle', cycleCount: 1 });
    expect(useStatsStore.getState().sessions).toHaveLength(1);
    expect(useStatsStore.getState().sessions[0]).toMatchObject({
      completed: true,
      outcome: 'completed',
      mode: 'focus',
    });
  });
});

describe('settings migrations', () => {
  it('v1 settings gain chime + ducking defaults', async () => {
    const v1 = { ...defaultSettings, theme: 'lemon', sound: { enabled: false, master: 0.3, channels: { rain: 0.4 } } };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ state: v1, version: 1 }));
    await useSettingsStore.persist.rehydrate();
    const s = useSettingsStore.getState();
    expect(s.theme).toBe('lemon');
    expect(s.sound).toEqual({ enabled: false, master: 0.3, channels: { rain: 0.4 }, chime: 'bell', ducking: true });
  });
});
