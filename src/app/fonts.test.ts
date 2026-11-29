import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(tsx?|css)$/.test(name) && !name.endsWith('.test.ts') ? [path] : [];
  });
}

describe('fonts', () => {
  it('no component uses the removed Press Start font', () => {
    const offenders = sourceFiles(join(process.cwd(), 'src')).filter((f) =>
      /font-press|Press_Start_2P/.test(readFileSync(f, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});
