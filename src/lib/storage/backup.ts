import { z } from 'zod';

/** Every localStorage key the app owns. Keep in sync when adding a persisted store. */
export const STORAGE_KEYS = [
  'miffy-settings',
  'miffy-timer',
  'miffy-tasks',
  'miffy-stats',
  'miffy-room',
  'miffy-exam',
  'miffy-music',
  'miffy-onboarding',
  'miffy-play',
  'miffy-ask',
] as const;

const envelopeSchema = z.object({
  app: z.literal('miffy-study'),
  format: z.literal(1),
  exportedAt: z.string(),
  data: z.record(z.string(), z.unknown()),
});
export type Backup = z.infer<typeof envelopeSchema>;

export function exportData(storage: Storage, now = new Date()): Backup {
  const data: Record<string, unknown> = {};
  for (const key of STORAGE_KEYS) {
    const raw = storage.getItem(key);
    if (!raw) continue;
    try {
      data[key] = JSON.parse(raw);
    } catch {
      // skip unreadable entries
    }
  }
  return { app: 'miffy-study', format: 1, exportedAt: now.toISOString(), data };
}

/**
 * Restore a backup. Only known keys are written; each store still validates its own
 * slice with zod on load (and backs up anything it can't read), so a bad file can't break the app.
 */
export function importData(
  storage: Storage,
  text: string,
): { ok: true; keys: string[] } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'That file isn’t valid JSON.' };
  }
  const result = envelopeSchema.safeParse(parsed);
  if (!result.success) return { ok: false, error: 'That file isn’t a Study Burrow backup.' };
  const keys = Object.keys(result.data.data).filter((k): k is (typeof STORAGE_KEYS)[number] =>
    (STORAGE_KEYS as readonly string[]).includes(k),
  );
  for (const key of keys) storage.setItem(key, JSON.stringify(result.data.data[key]));
  return { ok: true, keys };
}

/** Remove everything the app stored, including corrupt-data backups. */
export function resetData(storage: Storage): void {
  const doomed: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && STORAGE_KEYS.some((k) => key === k || key.startsWith(`${k}:backup:`))) doomed.push(key);
  }
  doomed.forEach((k) => storage.removeItem(k));
}
