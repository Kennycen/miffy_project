/**
 * Tiny in-memory sliding-window rate limiter, keyed by visitor (IP).
 * Best effort on serverless: each instance keeps its own counts and forgets them on cold start.
 * Google's own free-tier 429 is the real backstop; this just keeps one visitor from using everything up.
 */
export interface RateRule {
  windowMs: number;
  max: number;
}

export function createRateLimiter(rules: RateRule[]) {
  const longest = Math.max(...rules.map((r) => r.windowMs));
  const hits = new Map<string, number[]>();
  return {
    /** Records a hit and returns true if allowed; blocked hits are not counted. */
    hit(key: string, now: number): boolean {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < longest);
      const allowed = rules.every((r) => recent.filter((t) => now - t < r.windowMs).length < r.max);
      if (allowed) recent.push(now);
      if (recent.length) hits.set(key, recent);
      else hits.delete(key);
      if (hits.size > 5000) hits.delete(hits.keys().next().value as string);
      return allowed;
    },
  };
}
