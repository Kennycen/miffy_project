import { beforeEach, describe, expect, it } from 'vitest';
import { exportData, importData, resetData } from './backup';

beforeEach(() => localStorage.clear());

describe('backup', () => {
  it('round-trips known keys only', () => {
    localStorage.setItem('miffy-tasks', JSON.stringify({ state: { tasks: [] }, version: 1 }));
    localStorage.setItem('miffy-room', JSON.stringify({ state: { stars: 4, owned: [], placed: [] }, version: 1 }));
    localStorage.setItem('someone-else', 'x');
    const backup = exportData(localStorage, new Date('2026-11-29T00:00:00Z'));
    expect(Object.keys(backup.data).sort()).toEqual(['miffy-room', 'miffy-tasks']);

    localStorage.clear();
    const text = JSON.stringify({ ...backup, data: { ...backup.data, 'evil-key': 1 } });
    expect(importData(localStorage, text)).toEqual({ ok: true, keys: ['miffy-tasks', 'miffy-room'] });
    expect(JSON.parse(localStorage.getItem('miffy-room')!).state.stars).toBe(4);
    expect(localStorage.getItem('evil-key')).toBeNull();
  });

  it('rejects files that are not backups', () => {
    expect(importData(localStorage, 'nope')).toMatchObject({ ok: false });
    expect(importData(localStorage, '{"app":"other"}')).toMatchObject({ ok: false });
  });

  it('reset removes app data and corrupt-data backups but nothing else', () => {
    localStorage.setItem('miffy-settings', '{}');
    localStorage.setItem('miffy-settings:backup:123', '{}');
    localStorage.setItem('unrelated', 'keep');
    resetData(localStorage);
    expect(localStorage.length).toBe(1);
    expect(localStorage.getItem('unrelated')).toBe('keep');
  });
});
