import { describe, expect, it } from 'vitest';
import { createRateLimiter } from './rate-limit';

describe('createRateLimiter', () => {
  const rules = [{ windowMs: 60_000, max: 6 }];

  it('allows up to max hits in the window, then blocks', () => {
    const rl = createRateLimiter(rules);
    for (let i = 0; i < 6; i++) expect(rl.hit('ip', 1000 + i)).toBe(true);
    expect(rl.hit('ip', 2000)).toBe(false);
  });

  it('allows again once the window passes', () => {
    const rl = createRateLimiter(rules);
    for (let i = 0; i < 6; i++) rl.hit('ip', 0);
    expect(rl.hit('ip', 60_001)).toBe(true);
  });

  it('keeps keys independent', () => {
    const rl = createRateLimiter(rules);
    for (let i = 0; i < 6; i++) rl.hit('a', 0);
    expect(rl.hit('b', 0)).toBe(true);
  });

  it('enforces every rule (per minute and per day)', () => {
    const rl = createRateLimiter([
      { windowMs: 60_000, max: 6 },
      { windowMs: 86_400_000, max: 8 },
    ]);
    for (let i = 0; i < 6; i++) rl.hit('ip', 0);
    expect(rl.hit('ip', 61_000)).toBe(true);
    expect(rl.hit('ip', 61_001)).toBe(true);
    expect(rl.hit('ip', 61_002)).toBe(false);
  });

  it('does not count blocked hits', () => {
    const rl = createRateLimiter([{ windowMs: 1000, max: 1 }]);
    rl.hit('ip', 0);
    rl.hit('ip', 500);
    expect(rl.hit('ip', 1001)).toBe(true);
  });
});
