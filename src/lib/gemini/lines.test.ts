import { describe, expect, it } from 'vitest';
import { cleanLines, LINE_COUNTS } from './lines';

describe('cleanLines', () => {
  it('trims lines and keeps valid ones', () => {
    expect(cleanLines({ focus: [' Hi! '], break: ['Rest'], idle: ['Ready?'] })).toEqual({
      focus: ['Hi!'],
      break: ['Rest'],
      idle: ['Ready?'],
    });
  });

  it('drops empty and too-long lines', () => {
    const r = cleanLines({ focus: ['', 'x'.repeat(91), 'ok'], break: ['b'], idle: ['i'] });
    expect(r?.focus).toEqual(['ok']);
  });

  it('caps each group at its count', () => {
    const many = Array.from({ length: 10 }, (_, i) => `line ${i}`);
    const r = cleanLines({ focus: many, break: many, idle: many });
    expect(r?.focus).toHaveLength(LINE_COUNTS.focus);
    expect(r?.break).toHaveLength(LINE_COUNTS.break);
    expect(LINE_COUNTS).toEqual({ focus: 4, break: 2, idle: 2 });
  });

  it('returns null when a group ends up empty or input is junk', () => {
    expect(cleanLines({ focus: ['a'], break: [], idle: ['c'] })).toBeNull();
    expect(cleanLines('nope')).toBeNull();
    expect(cleanLines(null)).toBeNull();
    expect(cleanLines({ focus: [3], break: ['b'], idle: ['i'] })).toBeNull();
  });
});
