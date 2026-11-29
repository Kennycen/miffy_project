/**
 * Which study companions exist. Shared by the browser (settings, mascot) and the server (persona per companion),
 * so it lives in lib with no UI imports. The first one is the default for new and older saves.
 * Adding a companion: see "Add a companion" in docs/mascot.md.
 */
export const COMPANION_IDS = ['miffy', 'hamster'] as const;
export type CompanionId = (typeof COMPANION_IDS)[number];
export const DEFAULT_COMPANION: CompanionId = 'miffy';

export function isCompanionId(value: unknown): value is CompanionId {
  return (COMPANION_IDS as readonly unknown[]).includes(value);
}
