import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** WCAG contrast check for every theme's text tokens, read straight from themes.css. */
const css = readFileSync('src/app/themes.css', 'utf8');

function blocks(): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  for (const m of css.matchAll(/\[data-theme='(\w+)'\]\s*\{([^}]*)\}/g)) {
    out[m[1]] = Object.fromEntries([...m[2].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((v) => [v[1], v[2]]));
  }
  return out;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

describe('theme contrast (WCAG AA 4.5:1)', () => {
  const all = blocks();
  const base = all.strawberry; // other themes inherit unspecified tokens from :root/strawberry
  for (const [name, own] of Object.entries(all)) {
    const t = { ...base, ...own };
    for (const fg of ['text', 'text-soft']) {
      for (const bg of ['paper', 'paper-2', 'bg']) {
        it(`${name}: ${fg} on ${bg}`, () => expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5));
      }
    }
    it(`${name}: accent-text on accent`, () =>
      expect(contrast(t['accent-text'], t.accent)).toBeGreaterThanOrEqual(4.5));
  }
});
