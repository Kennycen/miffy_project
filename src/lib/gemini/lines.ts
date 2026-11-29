/** A batch of AI-written speech-bubble lines, grouped by when Miffy says them. */
export interface LineBatch {
  focus: string[];
  break: string[];
  idle: string[];
}

export const LINE_COUNTS = { focus: 4, break: 2, idle: 2 } as const;
export const LINE_MAX_CHARS = 90;

/** Validates what the model sent back. Returns null if any group has no usable line. */
export function cleanLines(raw: unknown): LineBatch | null {
  if (!raw || typeof raw !== 'object') return null;
  const out = {} as LineBatch;
  for (const group of Object.keys(LINE_COUNTS) as (keyof LineBatch)[]) {
    const list = (raw as Record<string, unknown>)[group];
    if (!Array.isArray(list)) return null;
    const lines = list
      .filter((l): l is string => typeof l === 'string')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && l.length <= LINE_MAX_CHARS)
      .slice(0, LINE_COUNTS[group]);
    if (lines.length === 0) return null;
    out[group] = lines;
  }
  return out;
}
