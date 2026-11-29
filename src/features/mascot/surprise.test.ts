import { describe, expect, it } from 'vitest';
import { canShowSurprise, nextSurpriseAt, pickSurprise } from './surprise';

const MIN = 60_000;

describe('nextSurpriseAt', () => {
  it('sometimes: 15–30 minutes from now', () => {
    expect(nextSurpriseAt(1000, 'sometimes', () => 0)).toBe(1000 + 15 * MIN);
    expect(nextSurpriseAt(1000, 'sometimes', () => 0.999)!).toBeLessThanOrEqual(1000 + 30 * MIN);
  });

  it('often: 5–12 minutes from now', () => {
    expect(nextSurpriseAt(0, 'often', () => 0)).toBe(5 * MIN);
    expect(nextSurpriseAt(0, 'often', () => 0.999)!).toBeLessThanOrEqual(12 * MIN);
  });

  it('off: never', () => {
    expect(nextSurpriseAt(0, 'off', () => 0.5)).toBeNull();
  });
});

describe('canShowSurprise', () => {
  const ok = { onboardingDone: true, dialogOpen: false, hidden: false, surpriseOpen: false };
  it('shows only when nothing is in the way', () => {
    expect(canShowSurprise(ok)).toBe(true);
    expect(canShowSurprise({ ...ok, onboardingDone: false })).toBe(false);
    expect(canShowSurprise({ ...ok, dialogOpen: true })).toBe(false);
    expect(canShowSurprise({ ...ok, hidden: true })).toBe(false);
    expect(canShowSurprise({ ...ok, surpriseOpen: true })).toBe(false);
  });
});

describe('pickSurprise', () => {
  it('weights peekaboo 40 / boop 30 / stretch 15 / water 15', () => {
    expect(pickSurprise(() => 0, { canEarnStar: true })).toBe('peekaboo');
    expect(pickSurprise(() => 0.39, { canEarnStar: true })).toBe('peekaboo');
    expect(pickSurprise(() => 0.4, { canEarnStar: true })).toBe('boop');
    expect(pickSurprise(() => 0.7, { canEarnStar: true })).toBe('stretch');
    expect(pickSurprise(() => 0.999, { canEarnStar: true })).toBe('water');
  });

  it('skips peekaboo once no stars are left to catch today', () => {
    expect(pickSurprise(() => 0, { canEarnStar: false })).toBe('boop');
    for (const r of [0, 0.2, 0.5, 0.8, 0.999]) {
      expect(pickSurprise(() => r, { canEarnStar: false })).not.toBe('peekaboo');
    }
  });
});
