import { describe, expect, it } from 'vitest';
import { ANIMATIONS, type MascotState } from './sprites';
import { CHARACTER } from './character';
import { MESSAGES, pickMessage } from './state';

describe('CHARACTER', () => {
  it('has an accessible label for every animation, naming the character', () => {
    for (const state of Object.keys(ANIMATIONS) as MascotState[]) {
      expect(CHARACTER.labels[state]).toContain(CHARACTER.name);
    }
  });

  it('is the single source of speech lines', () => {
    expect(MESSAGES).toBe(CHARACTER.lines);
  });

  it('names the app after the character', () => {
    expect(CHARACTER.appName).toContain(CHARACTER.name);
  });
});

describe('pickMessage with AI lines', () => {
  const ai = ['AI one', 'AI two'];

  it('uses AI lines for 2 of every 3 rotations and a built-in line for the third', () => {
    const picks = [0, 1, 2, 3, 4, 5].map((seed) => pickMessage('focus', seed, ai));
    expect(picks.filter((p) => ai.includes(p))).toHaveLength(4);
    expect(MESSAGES.focus).toContain(picks[2]);
    expect(MESSAGES.focus).toContain(picks[5]);
  });

  it('falls back to built-in lines with no or an empty AI pool', () => {
    expect(MESSAGES.focus).toContain(pickMessage('focus', 0));
    expect(MESSAGES.focus).toContain(pickMessage('focus', 0, []));
  });
});
