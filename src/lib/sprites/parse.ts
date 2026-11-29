import type { Legend } from './palette';

export interface ParsedFrame {
  width: number;
  height: number;
  /** solid runs of one color on one row: cheap to draw with fillRect */
  runs: { x: number; y: number; len: number; color: string }[];
}

export class SpriteError extends Error {}

/** Check a frame is a `size`x`size` grid that only uses legend characters. */
export function validateFrame(rows: readonly string[], legend: Legend, size: number): void {
  if (rows.length !== size) throw new SpriteError(`expected ${size} rows, got ${rows.length}`);
  rows.forEach((row, y) => {
    if (row.length !== size) throw new SpriteError(`row ${y}: expected ${size} chars, got ${row.length}`);
    for (const ch of row) {
      if (!(ch in legend)) throw new SpriteError(`row ${y}: unknown pixel '${ch}'`);
    }
  });
}

export function parseFrame(rows: readonly string[], legend: Legend): ParsedFrame {
  const runs: ParsedFrame['runs'] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const color = legend[row[x]] ?? null;
      let len = 1;
      while (x + len < row.length && row[x + len] === row[x]) len++;
      if (color) runs.push({ x, y, len, color });
      x += len;
    }
  });
  return { width: rows[0]?.length ?? 0, height: rows.length, runs };
}
