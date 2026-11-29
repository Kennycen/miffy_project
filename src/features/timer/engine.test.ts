import { describe, expect, it } from 'vitest';
import {
  formatClock,
  getProgress,
  getRemaining,
  initialTimerState,
  nextMode,
  pause,
  reset,
  resume,
  setMode,
  skip,
  start,
  tick,
  type TimerConfig,
} from '@/features/timer/engine';

const config: TimerConfig = { durations: { focus: 25, short: 5, long: 15 }, longBreakEvery: 4 };
const MIN = 60_000;
const T0 = 1_700_000_000_000;

describe('timer engine', () => {
  it('idle shows the full duration', () => {
    expect(getRemaining(initialTimerState, T0, config)).toBe(25 * MIN);
  });

  it('start sets endsAt from now', () => {
    const s = start(initialTimerState, T0, config);
    expect(s.status).toBe('running');
    expect(s.endsAt).toBe(T0 + 25 * MIN);
    expect(getRemaining(s, T0 + 10 * MIN, config)).toBe(15 * MIN);
    expect(getProgress(s, T0 + 10 * MIN, config)).toBeCloseTo(0.4);
  });

  it('pause freezes remaining time and resume continues from it', () => {
    const running = start(initialTimerState, T0, config);
    const paused = pause(running, T0 + 5 * MIN);
    expect(paused.status).toBe('paused');
    expect(paused.remainingMs).toBe(20 * MIN);
    // time passing while paused does not count
    expect(getRemaining(paused, T0 + 60 * MIN, config)).toBe(20 * MIN);
    const resumed = resume(paused, T0 + 60 * MIN);
    expect(resumed.endsAt).toBe(T0 + 80 * MIN);
    expect(start(paused, T0 + 60 * MIN, config)).toEqual(resumed);
  });

  it('stays accurate with irregular (throttled background) ticks', () => {
    let s = start(initialTimerState, T0, config);
    // background tab: ticks arrive only once a minute, at jittered times
    for (const t of [61_234, 125_001, 183_999, 600_017]) {
      const r = tick(s, T0 + t, config);
      expect(r.event).toBeNull();
      s = r.state;
      expect(getRemaining(s, T0 + t, config)).toBe(25 * MIN - t);
    }
  });

  it('completes exactly once when the end passes, even if the tick is late', () => {
    const s = start({ ...initialTimerState, activeTaskId: 't1' }, T0, config);
    const late = tick(s, T0 + 25 * MIN + 42_000, config);
    expect(late.event).toMatchObject({
      kind: 'completed',
      mode: 'focus',
      durationMs: 25 * MIN,
      startedAt: T0,
      taskId: 't1',
    });
    expect(late.state).toMatchObject({ mode: 'short', status: 'idle', cycleCount: 1, activeTaskId: 't1' });
    expect(tick(late.state, T0 + 26 * MIN, config).event).toBeNull();
  });

  it('auto-start begins the next session exactly when the previous ended', () => {
    const s = start(initialTimerState, T0, config);
    const r = tick(s, T0 + 30 * MIN, config, true);
    expect(r.state.status).toBe('running');
    expect(r.state.mode).toBe('short');
    expect(r.state.endsAt).toBe(T0 + 25 * MIN + 5 * MIN);
  });

  it('cycles focus → short ×3 → long on the 4th focus', () => {
    let s = initialTimerState;
    let t = T0;
    const modes: string[] = [];
    for (let i = 0; i < 8; i++) {
      s = start(s, t, config);
      t = s.endsAt!;
      s = tick(s, t, config).state;
      modes.push(s.mode);
    }
    expect(modes).toEqual(['short', 'focus', 'short', 'focus', 'short', 'focus', 'long', 'focus']);
  });

  it('nextMode handles edge intervals', () => {
    expect(nextMode('focus', 1, 1)).toBe('long');
    expect(nextMode('focus', 2, 0)).toBe('long'); // clamped to every 1
    expect(nextMode('long', 4, 4)).toBe('focus');
  });

  it('reset of a started session reports abandoned', () => {
    const s = start(initialTimerState, T0, config);
    const r = reset(s, T0 + 3 * MIN, config);
    expect(r.event).toMatchObject({ kind: 'abandoned', durationMs: 3 * MIN });
    expect(r.state).toMatchObject({ mode: 'focus', status: 'idle', cycleCount: 0 });
    expect(r.state.endsAt).toBeUndefined();
    expect(reset(initialTimerState, T0, config).event).toBeNull();
  });

  it('skip reports skipped and advances the rhythm', () => {
    const s = pause(start(initialTimerState, T0, config), T0 + MIN);
    const r = skip(s, T0 + 2 * MIN, config);
    expect(r.event).toMatchObject({ kind: 'skipped', durationMs: MIN });
    expect(r.state).toMatchObject({ mode: 'short', status: 'idle', cycleCount: 1 });
    expect(skip(initialTimerState, T0, config).event).toBeNull();
  });

  it('setMode switches mode and abandons a running session', () => {
    const s = start(initialTimerState, T0, config);
    const r = setMode(s, 'long', T0 + MIN, config);
    expect(r.state).toMatchObject({ mode: 'long', status: 'idle' });
    expect(r.event?.kind).toBe('abandoned');
  });

  it('supports fractional custom minutes', () => {
    const c = { ...config, durations: { ...config.durations, focus: 0.1 } };
    const s = start(initialTimerState, T0, c);
    expect(s.endsAt).toBe(T0 + 6_000);
  });

  it('formats the clock, rounding up', () => {
    expect(formatClock(25 * MIN)).toBe('25:00');
    expect(formatClock(1)).toBe('00:01');
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(90 * MIN)).toBe('1:30:00');
  });
});
