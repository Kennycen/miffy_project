import { describe, expect, it } from 'vitest';
import { deriveMascotState, MESSAGES, pickMessage } from '@/features/mascot/state';

const base = { status: 'idle' as const, mode: 'focus' as const, now: 1000, celebrateUntil: 0, waveUntil: 0 };

describe('mascot state machine', () => {
  it('maps timer state to animation', () => {
    expect(deriveMascotState(base)).toBe('idle');
    expect(deriveMascotState({ ...base, status: 'running' })).toBe('focus');
    expect(deriveMascotState({ ...base, status: 'running', mode: 'short' })).toBe('break');
    expect(deriveMascotState({ ...base, status: 'running', mode: 'long' })).toBe('break');
    expect(deriveMascotState({ ...base, status: 'paused' })).toBe('idle');
  });

  it('gets sleepy late at night only when idle', () => {
    expect(deriveMascotState({ ...base, hour: 23 })).toBe('sleepy');
    expect(deriveMascotState({ ...base, hour: 2 })).toBe('sleepy');
    expect(deriveMascotState({ ...base, hour: 5 })).toBe('idle');
    expect(deriveMascotState({ ...base, hour: 23, status: 'running' })).toBe('focus');
  });

  it('celebrate and wave take priority while active', () => {
    expect(deriveMascotState({ ...base, status: 'running', waveUntil: 2000 })).toBe('wave');
    expect(deriveMascotState({ ...base, waveUntil: 2000, celebrateUntil: 2000 })).toBe('celebrate');
    expect(deriveMascotState({ ...base, celebrateUntil: 999 })).toBe('idle');
  });

  it('munch beats happy and wave; celebrate beats munch', () => {
    expect(deriveMascotState({ ...base, munchUntil: 2000, happyUntil: 2000, waveUntil: 2000 })).toBe('munch');
    expect(deriveMascotState({ ...base, happyUntil: 2000, waveUntil: 2000 })).toBe('happy');
    expect(deriveMascotState({ ...base, celebrateUntil: 2000, munchUntil: 2000 })).toBe('celebrate');
  });

  it('petting shows happy even during focus, then returns', () => {
    expect(deriveMascotState({ ...base, status: 'running', happyUntil: 2000 })).toBe('happy');
    expect(deriveMascotState({ ...base, status: 'running', happyUntil: 999 })).toBe('focus');
  });

  it('has kind lines for petting, tickles, treats and surprises', () => {
    for (const k of ['pet', 'tickle', 'treat', 'surprise'] as const) expect(MESSAGES[k].length).toBeGreaterThan(0);
    expect(MESSAGES.tickle).toContain('Hehe, that tickles!! ♡');
  });

  it('messages are kind (no shaming words)', () => {
    const all = Object.values(MESSAGES).flat().join(' ').toLowerCase();
    for (const bad of ['lazy', 'fail', 'shame', 'disappoint', 'should have']) expect(all).not.toContain(bad);
    expect(pickMessage('abandoned', 3)).toBe('That’s okay. Let’s try again when you’re ready.');
  });
});
