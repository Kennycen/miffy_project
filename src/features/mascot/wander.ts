/** Mochi's floor, as % of the room width (keeps her clear of the flower pot at 17%). */
export const WANDER_MIN = 20;
export const WANDER_MAX = 80;
const MIN_STEP = 10;
/** ms per 1% of room width: 10% per second, an unhurried waddle */
const MS_PER_PERCENT = 100;

export interface Walk {
  targetX: number;
  durationMs: number;
  facing: 'left' | 'right';
  /** pause after arriving before the next walk */
  restMs: number;
}

/** Plan Mochi's next little walk. Pure: pass `Math.random` from an effect. */
export function nextWalk(currentX: number, rand: () => number): Walk {
  const from = Math.min(WANDER_MAX, Math.max(WANDER_MIN, currentX));
  const leftLen = Math.max(0, from - MIN_STEP - WANDER_MIN);
  const rightLen = Math.max(0, WANDER_MAX - (from + MIN_STEP));
  const pick = rand() * (leftLen + rightLen);
  const targetX = Math.round(pick < leftLen ? WANDER_MIN + pick : from + MIN_STEP + (pick - leftLen));
  return {
    targetX,
    durationMs: Math.abs(targetX - from) * MS_PER_PERCENT,
    facing: targetX < from ? 'left' : 'right',
    restMs: Math.round(4000 + rand() * 6000),
  };
}
