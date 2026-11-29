export const SURPRISE_FREQUENCIES = ['off', 'sometimes', 'often'] as const;
export type SurpriseFrequency = (typeof SURPRISE_FREQUENCIES)[number];
export type SurpriseKind = 'peekaboo' | 'boop' | 'stretch' | 'water';

/** a pop-up with no interaction leaves after this long */
export const SURPRISE_IDLE_MS = 8000;
export const PEEKABOO_ROUND_MS = 6000;
export const PEEKABOO_HOP_MS = 1100;
export const PEEKABOO_HOP_MS_REDUCED = 2000;
export const MAX_CATCHES_PER_DAY = 5;

const MIN = 60_000;
const WINDOWS: Record<Exclude<SurpriseFrequency, 'off'>, [number, number]> = {
  sometimes: [15 * MIN, 30 * MIN],
  often: [5 * MIN, 12 * MIN],
};

/** When Miffy should pop in next, or null when surprises are off. */
export function nextSurpriseAt(now: number, frequency: SurpriseFrequency, rand: () => number): number | null {
  if (frequency === 'off') return null;
  const [lo, hi] = WINDOWS[frequency];
  return now + Math.round(lo + rand() * (hi - lo));
}

export function canShowSurprise(c: {
  onboardingDone: boolean;
  dialogOpen: boolean;
  hidden: boolean;
  surpriseOpen: boolean;
}): boolean {
  return c.onboardingDone && !c.dialogOpen && !c.hidden && !c.surpriseOpen;
}

const WEIGHTS: [SurpriseKind, number][] = [
  ['peekaboo', 40],
  ['boop', 30],
  ['stretch', 15],
  ['water', 15],
];

/** Which surprise to show; peekaboo only while a star can still be caught today. */
export function pickSurprise(rand: () => number, opts: { canEarnStar: boolean }): SurpriseKind {
  const pool = opts.canEarnStar ? WEIGHTS : WEIGHTS.filter(([k]) => k !== 'peekaboo');
  const total = pool.reduce((t, [, w]) => t + w, 0);
  let r = rand() * total;
  for (const [kind, w] of pool) {
    if (r < w) return kind;
    r -= w;
  }
  return pool[pool.length - 1][0];
}
