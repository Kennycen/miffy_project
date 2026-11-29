import { beforeEach, describe, expect, it } from 'vitest';
import { usePlayStore } from './play-store';
import { MAX_CATCHES_PER_DAY } from './surprise';

const DAY = 24 * 60 * 60 * 1000;
const noon = new Date(2026, 10, 29, 12, 0).getTime();

beforeEach(() => usePlayStore.setState({ catchDay: undefined, catchesToday: 0 }));

describe('peekaboo catches', () => {
  it('give a star at most 5 times a day', () => {
    const { recordCatch } = usePlayStore.getState();
    for (let i = 0; i < MAX_CATCHES_PER_DAY; i++) expect(recordCatch(noon + i)).toBe(true);
    expect(recordCatch(noon + 10)).toBe(false);
    expect(usePlayStore.getState().canCatch(noon + 10)).toBe(false);
  });

  it('roll over at local midnight', () => {
    const { recordCatch } = usePlayStore.getState();
    for (let i = 0; i < MAX_CATCHES_PER_DAY; i++) recordCatch(noon);
    const tomorrow = noon + DAY;
    expect(usePlayStore.getState().canCatch(tomorrow)).toBe(true);
    expect(recordCatch(tomorrow)).toBe(true);
    expect(usePlayStore.getState().catchesToday).toBe(1);
  });
});
