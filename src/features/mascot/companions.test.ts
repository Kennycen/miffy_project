import { describe, expect, it } from 'vitest';
import { validateFrame } from '@/lib/sprites/parse';
import { COMPANION_IDS } from '@/lib/companion-ids';
import { COMPANIONS, getCompanion } from './companions';
import { CHARACTER, type MessageKind } from './character';
import { ANIMATIONS, type MascotState } from './sprites';
import { pickMessage } from './state';

const STATES = Object.keys(ANIMATIONS) as MascotState[];
const KINDS = Object.keys(CHARACTER.lines) as MessageKind[];

describe('companions', () => {
  it('lists the bunny first (the default) and Pip the hamster', () => {
    expect(COMPANION_IDS).toEqual(['miffy', 'hamster']);
    expect(COMPANIONS.hamster.name).toBe('Pip');
    expect(COMPANIONS.hamster.species).toBe('hamster');
  });

  it('gives each companion a tab-title emoji', () => {
    expect(COMPANIONS.miffy.emoji).toBe('🐰');
    expect(COMPANIONS.hamster.emoji).toBe('🐹');
  });

  it('keeps the existing bunny exactly as it is', () => {
    expect(COMPANIONS.miffy.animations).toBe(ANIMATIONS);
    expect(COMPANIONS.miffy.lines).toBe(CHARACTER.lines);
  });

  it('falls back to the default for an unknown id', () => {
    expect(getCompanion('nope')).toBe(COMPANIONS.miffy);
    expect(getCompanion('hamster')).toBe(COMPANIONS.hamster);
  });

  for (const id of COMPANION_IDS) {
    const c = COMPANIONS[id];
    describe(id, () => {
      it('has every animation: 2–6 frames of 32x32 using only its palette, at most 8 colors', () => {
        for (const state of STATES) {
          const anim = c.animations[state];
          expect(anim.frames.length).toBeGreaterThanOrEqual(2);
          expect(anim.frames.length).toBeLessThanOrEqual(6);
          for (const frame of anim.frames) validateFrame(frame, c.palette, 32);
          expect(new Set(anim.frames.flat().join('').replaceAll('.', '')).size).toBeLessThanOrEqual(8);
        }
      });

      it('has a 16x16 treat sprite', () => {
        validateFrame(c.treatSprite, c.palette, 16);
      });

      it('has a screen-reader label naming them for every animation', () => {
        for (const state of STATES) expect(c.labels[state]).toContain(c.name);
      });

      it('has at least one kind line for every moment', () => {
        for (const kind of KINDS) expect(c.lines[kind].length).toBeGreaterThan(0);
      });
    });
  }
});

describe('pickMessage per companion', () => {
  it("uses the picked companion's own lines", () => {
    expect(COMPANIONS.hamster.lines.treat).toContain(pickMessage('treat', 0, undefined, 'hamster'));
    expect(CHARACTER.lines.treat).toContain(pickMessage('treat', 0, undefined, 'miffy'));
  });
});
