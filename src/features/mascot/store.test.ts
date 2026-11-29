import { beforeEach, describe, expect, it } from 'vitest';
import { MESSAGES } from './state';
import { useMascotStore } from './store';

beforeEach(() =>
  useMascotStore.setState({
    celebrateUntil: 0,
    waveUntil: 0,
    happyUntil: 0,
    munchUntil: 0,
    pets: [],
    override: null,
    at: 0,
  }),
);

describe('petting', () => {
  it('a pet makes Mochi happy for 1.5 s', () => {
    expect(useMascotStore.getState().pet(10_000)).toBe('happy');
    expect(useMascotStore.getState().happyUntil).toBe(11_500);
  });

  it('five quick pets tickle her into a celebration', () => {
    const { pet } = useMascotStore.getState();
    for (let i = 0; i < 4; i++) expect(pet(10_000 + i * 500)).toBe('happy');
    expect(pet(12_000)).toBe('tickle');
    const s = useMascotStore.getState();
    expect(s.celebrateUntil).toBe(14_000);
    expect(s.override?.text).toBe('Hehe, that tickles!! ♡');
    expect(s.pets).toEqual([]);
  });

  it('slow pets never tickle', () => {
    const { pet } = useMascotStore.getState();
    for (let i = 0; i < 8; i++) expect(pet(10_000 + i * 4000)).toBe('happy');
  });
});

describe('treats', () => {
  it('feeding makes Mochi munch for 3 s with a treat line', () => {
    useMascotStore.getState().feed(5000);
    const s = useMascotStore.getState();
    expect(s.munchUntil).toBe(8000);
    expect(MESSAGES.treat).toContain(s.override?.text);
  });
});
