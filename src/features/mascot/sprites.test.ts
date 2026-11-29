import { describe, expect, it } from 'vitest';
import { ANIMATIONS, FLOWER_STAGES, STRAWBERRY } from '@/features/mascot/sprites';
import { LEGEND } from '@/lib/sprites/palette';
import { parseFrame, SpriteError, validateFrame } from '@/lib/sprites/parse';
import { backingScale } from '@/lib/sprites/render';

describe('Miffy sprites', () => {
  for (const [state, anim] of Object.entries(ANIMATIONS)) {
    it(`${state}: every frame is 32x32 and uses only legend chars`, () => {
      expect(anim.frames.length).toBeGreaterThanOrEqual(2);
      expect(anim.frames.length).toBeLessThanOrEqual(6);
      for (const frame of anim.frames) validateFrame(frame, LEGEND, 32);
    });
  }

  it('flower stages are 16x16', () => {
    expect(FLOWER_STAGES).toHaveLength(5);
    for (const f of FLOWER_STAGES) validateFrame(f, LEGEND, 16);
  });

  it('strawberry treat is 16x16 and uses the legend', () => {
    validateFrame(STRAWBERRY, LEGEND, 16);
  });

  it('has the playtime animations', () => {
    for (const s of ['walk', 'happy', 'munch', 'peek']) expect(ANIMATIONS).toHaveProperty(s);
  });

  it('uses at most 8 colors per sprite', () => {
    for (const anim of Object.values(ANIMATIONS)) {
      const colors = new Set(anim.frames.flat().join('').replaceAll('.', ''));
      expect(colors.size).toBeLessThanOrEqual(8);
    }
  });
});

describe('sprite parser', () => {
  it('rejects wrong sizes and unknown chars', () => {
    expect(() => validateFrame(['..', '..'], LEGEND, 3)).toThrow(SpriteError);
    expect(() => validateFrame(['.x', '..'], LEGEND, 2)).toThrow(/unknown pixel 'x'/);
  });

  it('merges same-colored runs and skips transparency', () => {
    const p = parseFrame(['oo.f', '....'], LEGEND);
    expect(p.runs).toEqual([
      { x: 0, y: 0, len: 2, color: LEGEND.o },
      { x: 3, y: 0, len: 1, color: LEGEND.f },
    ]);
  });

  it('always scales to whole device pixels', () => {
    expect(backingScale(4, 1)).toBe(4);
    expect(backingScale(4, 1.5)).toBe(6);
    expect(backingScale(3, 1.25)).toBe(4);
    expect(Number.isInteger(backingScale(4, 2.625))).toBe(true);
  });
});
