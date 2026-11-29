import type { ZodType } from 'zod';
import type { PersistOptions } from 'zustand/middleware';

/**
 * Versioned migrations per persisted store. Add a function keyed by the
 * version it upgrades *from* (e.g. `1: (s) => ({ ...s, newField: x })`) and
 * bump that store's version.
 */
export type Migration = (state: unknown) => unknown;
export type MigrationMap = Record<number, Migration>;

export function runMigrations(state: unknown, from: number, to: number, map: MigrationMap): unknown {
  let current = state;
  for (let v = from; v < to; v++) {
    const step = map[v];
    if (step) current = step(current);
  }
  return current;
}

/** Keep the unreadable blob around so nothing is silently lost. */
export function backupCorrupt(name: string, raw: unknown): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(`${name}:backup:${Date.now()}`, JSON.stringify(raw));
  } catch {
    // storage full or unavailable: nothing else we can do
  }
}

/**
 * Persist options shared by every store: skip automatic hydration (we
 * rehydrate after mount so server and client markup agree), run migrations,
 * and validate the persisted slice with zod, falling back to defaults.
 */
export function persistOptions<T, P>(opts: {
  name: string;
  version: number;
  schema: ZodType<P>;
  partialize: (state: T) => P;
  migrations?: MigrationMap;
}): PersistOptions<T, P> {
  return {
    name: opts.name,
    version: opts.version,
    skipHydration: true,
    partialize: opts.partialize,
    migrate: (persisted, fromVersion) =>
      runMigrations(persisted, fromVersion, opts.version, opts.migrations ?? {}) as P,
    merge: (persisted, current) => {
      if (persisted === undefined || persisted === null) return current;
      const parsed = opts.schema.safeParse(persisted);
      if (!parsed.success) {
        backupCorrupt(opts.name, persisted);
        return current;
      }
      return { ...current, ...parsed.data };
    },
  };
}
