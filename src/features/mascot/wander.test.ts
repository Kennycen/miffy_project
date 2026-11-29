import { describe, expect, it } from 'vitest';
import { nextWalk, WANDER_MAX, WANDER_MIN } from './wander';

const seq = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe('nextWalk', () => {
  it('always lands inside the room floor', () => {
    for (const r of [0, 0.25, 0.5, 0.75, 0.999]) {
      for (const from of [WANDER_MIN, 50, WANDER_MAX]) {
        const w = nextWalk(from, () => r);
        expect(w.targetX).toBeGreaterThanOrEqual(WANDER_MIN);
        expect(w.targetX).toBeLessThanOrEqual(WANDER_MAX);
      }
    }
  });

  it('moves at least 10% so a walk is visible', () => {
    for (const r of [0, 0.3, 0.5, 0.7, 0.999]) {
      for (const from of [WANDER_MIN, 45, 50, WANDER_MAX]) {
        expect(Math.abs(nextWalk(from, () => r).targetX - from)).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it('faces the way it walks', () => {
    expect(nextWalk(WANDER_MIN, () => 0.5).facing).toBe('right');
    expect(nextWalk(WANDER_MAX, () => 0.5).facing).toBe('left');
  });

  it('walks at 10% of the room per second and rests 4–10 s', () => {
    const w = nextWalk(50, seq(0, 0));
    expect(w.durationMs).toBe(Math.abs(w.targetX - 50) * 100);
    expect(w.restMs).toBe(4000);
    expect(nextWalk(50, seq(0, 0.999)).restMs).toBeLessThanOrEqual(10_000);
  });
});
