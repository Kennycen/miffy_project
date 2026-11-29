import { beforeEach, describe, expect, it } from 'vitest';
import { validateFrame } from '@/lib/sprites/parse';
import { ROOM_ITEMS, windowSprite } from './items';
import { ROOM_LEGEND, ROOM_SPRITES } from './sprites';
import { useRoomStore } from './store';

beforeEach(() => useRoomStore.setState({ stars: 0, owned: [], placed: [] }));

describe('room sprites', () => {
  for (const [id, rows] of Object.entries(ROOM_SPRITES)) {
    it(`${id} is rectangular, uses the legend, ≤ 6 colors`, () => {
      expect(rows.every((r) => r.length === rows[0].length)).toBe(true);
      for (const r of rows) for (const ch of r) expect(ch in ROOM_LEGEND).toBe(true);
      expect(new Set(rows.join('').replaceAll('.', '')).size).toBeLessThanOrEqual(6);
    });
  }
  it('every catalog item has a sprite', () => {
    for (const item of ROOM_ITEMS) expect(ROOM_SPRITES[item.sprite]).toBeDefined();
    expect(() => validateFrame(ROOM_SPRITES.rug, ROOM_LEGEND, 32)).toThrow(); // not square, as expected
  });
  it('window follows the clock', () => {
    expect(windowSprite(5)).toBe('window-night');
    expect(windowSprite(6)).toBe('window-day');
    expect(windowSprite(18)).toBe('window-day');
    expect(windowSprite(19)).toBe('window-night');
  });
});

describe('room store', () => {
  it('spend never goes below zero', () => {
    const { earn, spend } = useRoomStore.getState();
    expect(spend(1)).toBe(false);
    expect(useRoomStore.getState().stars).toBe(0);
    earn(2);
    expect(spend(1)).toBe(true);
    expect(spend(1)).toBe(true);
    expect(spend(1)).toBe(false);
    expect(spend(0)).toBe(false);
    expect(useRoomStore.getState().stars).toBe(0);
  });

  it('buys with stars and places in the fixed slot', () => {
    const { earn, buy } = useRoomStore.getState();
    expect(buy('plant')).toBe(false); // 0 stars
    earn(5);
    expect(buy('plant')).toBe(true);
    expect(useRoomStore.getState()).toMatchObject({
      stars: 2,
      owned: ['plant'],
      placed: [{ itemId: 'plant', x: 70, y: 40 }],
    });
    expect(buy('plant')).toBe(false); // already owned
    expect(buy('nope')).toBe(false);
  });
  it('toggles placement only for owned items', () => {
    const s = useRoomStore.getState();
    s.togglePlaced('lamp');
    expect(useRoomStore.getState().placed).toEqual([]);
    s.earn(10);
    s.buy('lamp');
    s.togglePlaced('lamp');
    expect(useRoomStore.getState().placed).toEqual([]);
    s.togglePlaced('lamp');
    expect(useRoomStore.getState().placed).toHaveLength(1);
  });
});
