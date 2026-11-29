import { describe, expect, it } from 'vitest';
import { runMigrations } from '@/lib/storage/persist';
import { settingsSchema } from './schema';
import { defaultSettings, SETTINGS_MIGRATIONS, SETTINGS_VERSION } from './store';

describe('settings migrations', () => {
  it('v2 settings without surprises load as "sometimes" and keep everything else', () => {
    const v2: Record<string, unknown> = { ...defaultSettings, theme: 'night' };
    delete v2.surprises;
    const migrated = runMigrations(v2, 2, SETTINGS_VERSION, SETTINGS_MIGRATIONS);
    const parsed = settingsSchema.parse(migrated);
    expect(parsed.surprises).toBe('sometimes');
    expect(parsed.theme).toBe('night');
  });

  it('v1 settings migrate all the way', () => {
    const v1: Record<string, unknown> = {
      ...defaultSettings,
      sound: { enabled: true, master: 0.6, channels: {} },
    };
    delete v1.surprises;
    expect(settingsSchema.safeParse(runMigrations(v1, 1, SETTINGS_VERSION, SETTINGS_MIGRATIONS)).success).toBe(true);
  });

  it('defaults to sometimes', () => {
    expect(defaultSettings.surprises).toBe('sometimes');
    expect(SETTINGS_VERSION).toBe(5);
  });

  it('v4 settings keep the bunny as their companion', () => {
    const v4: Record<string, unknown> = { ...defaultSettings, theme: 'lemon' };
    delete v4.companion;
    const parsed = settingsSchema.parse(runMigrations(v4, 4, SETTINGS_VERSION, SETTINGS_MIGRATIONS));
    expect(parsed.companion).toBe('miffy');
    expect(parsed.theme).toBe('lemon');
    expect(defaultSettings.companion).toBe('miffy');
  });

  it('rejects an unknown companion', () => {
    expect(settingsSchema.safeParse({ ...defaultSettings, companion: 'dragon' }).success).toBe(false);
  });

  it('v3 settings gain smart lines, on by default', () => {
    const v3: Record<string, unknown> = { ...defaultSettings, theme: 'matcha' };
    delete v3.smartLines;
    const parsed = settingsSchema.parse(runMigrations(v3, 3, SETTINGS_VERSION, SETTINGS_MIGRATIONS));
    expect(parsed.smartLines).toBe(true);
    expect(parsed.theme).toBe('matcha');
    expect(defaultSettings.smartLines).toBe(true);
  });
});
