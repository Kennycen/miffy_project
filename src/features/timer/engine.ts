/**
 * Pure, timestamp-based Pomodoro engine.
 *
 * Remaining time is always derived from `endsAt - now`, never from counting
 * ticks, so the timer stays accurate in throttled background tabs and across
 * page reloads. Every function takes `now` explicitly and returns new state.
 */

export type Mode = 'focus' | 'short' | 'long';
export type Status = 'idle' | 'running' | 'paused';

export interface Durations {
  /** minutes */
  focus: number;
  short: number;
  long: number;
}

export interface TimerConfig {
  durations: Durations;
  /** a long break replaces the short break after every N completed focus sessions */
  longBreakEvery: number;
}

export interface TimerState {
  mode: Mode;
  status: Status;
  /** epoch ms when the running session ends (status === 'running') */
  endsAt?: number;
  /** ms left when paused (status === 'paused') */
  remainingMs?: number;
  /** epoch ms when the current session was first started */
  startedAt?: number;
  /** number of focus sessions finished (completed or skipped) in this cycle */
  cycleCount: number;
  activeTaskId?: string;
}

/** Something that happened to a session; the caller decides how to log it. */
export interface SessionEvent {
  kind: 'completed' | 'skipped' | 'abandoned';
  mode: Mode;
  startedAt: number;
  /** ms actually spent in the session */
  durationMs: number;
  taskId?: string;
}

export const MODE_LABEL: Record<Mode, string> = {
  focus: 'Focus',
  short: 'Short Break',
  long: 'Long Break',
};

export const initialTimerState: TimerState = { mode: 'focus', status: 'idle', cycleCount: 0 };

export function durationMs(mode: Mode, config: TimerConfig): number {
  return Math.round(config.durations[mode] * 60_000);
}

export function getRemaining(state: TimerState, now: number, config: TimerConfig): number {
  switch (state.status) {
    case 'running':
      return Math.max(0, (state.endsAt ?? now) - now);
    case 'paused':
      return Math.max(0, state.remainingMs ?? 0);
    default:
      return durationMs(state.mode, config);
  }
}

/** 0..1 progress through the current session. */
export function getProgress(state: TimerState, now: number, config: TimerConfig): number {
  const total = durationMs(state.mode, config);
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, 1 - getRemaining(state, now, config) / total));
}

/**
 * Which mode follows `mode`. `cycleCount` is the number of focus sessions
 * finished *including* the one that just ended.
 */
export function nextMode(mode: Mode, cycleCount: number, longBreakEvery: number): Mode {
  if (mode !== 'focus') return 'focus';
  const every = Math.max(1, Math.floor(longBreakEvery));
  return cycleCount > 0 && cycleCount % every === 0 ? 'long' : 'short';
}

export function start(state: TimerState, now: number, config: TimerConfig): TimerState {
  if (state.status === 'running') return state;
  if (state.status === 'paused') return resume(state, now);
  return {
    ...state,
    status: 'running',
    startedAt: now,
    endsAt: now + durationMs(state.mode, config),
    remainingMs: undefined,
  };
}

export function pause(state: TimerState, now: number): TimerState {
  if (state.status !== 'running') return state;
  return {
    ...state,
    status: 'paused',
    remainingMs: Math.max(0, (state.endsAt ?? now) - now),
    endsAt: undefined,
  };
}

export function resume(state: TimerState, now: number): TimerState {
  if (state.status !== 'paused') return state;
  return {
    ...state,
    status: 'running',
    endsAt: now + (state.remainingMs ?? 0),
    remainingMs: undefined,
  };
}

function elapsed(state: TimerState, now: number, config: TimerConfig): number {
  return durationMs(state.mode, config) - getRemaining(state, now, config);
}

function toIdle(state: TimerState, mode: Mode, cycleCount: number): TimerState {
  return {
    mode,
    status: 'idle',
    cycleCount,
    activeTaskId: state.activeTaskId,
  };
}

/** Stop and rewind the current session. A started session is reported as abandoned. */
export function reset(
  state: TimerState,
  now: number,
  config: TimerConfig,
): { state: TimerState; event: SessionEvent | null } {
  const event: SessionEvent | null =
    state.status === 'idle' || state.startedAt === undefined
      ? null
      : {
          kind: 'abandoned',
          mode: state.mode,
          startedAt: state.startedAt,
          durationMs: elapsed(state, now, config),
          taskId: state.activeTaskId,
        };
  return { state: toIdle(state, state.mode, state.cycleCount), event };
}

/** Jump to the next mode without completing. Skips still advance the rhythm. */
export function skip(
  state: TimerState,
  now: number,
  config: TimerConfig,
): { state: TimerState; event: SessionEvent | null } {
  const cycleCount = state.mode === 'focus' ? state.cycleCount + 1 : state.cycleCount;
  const event: SessionEvent | null =
    state.startedAt === undefined || state.status === 'idle'
      ? null
      : {
          kind: 'skipped',
          mode: state.mode,
          startedAt: state.startedAt,
          durationMs: elapsed(state, now, config),
          taskId: state.activeTaskId,
        };
  const mode = nextMode(state.mode, cycleCount, config.longBreakEvery);
  return { state: toIdle(state, mode, cycleCount), event };
}

/** Manually choose a mode. Abandons whatever was in progress. */
export function setMode(
  state: TimerState,
  mode: Mode,
  now: number,
  config: TimerConfig,
): { state: TimerState; event: SessionEvent | null } {
  const { event } = reset(state, now, config);
  return { state: toIdle(state, mode, state.cycleCount), event };
}

/**
 * Advance time. If the running session has reached its end, it completes and
 * the timer moves to the next mode (auto-starting it when `autoStart` is set,
 * with the new session beginning exactly when the previous one ended).
 */
export function tick(
  state: TimerState,
  now: number,
  config: TimerConfig,
  autoStart = false,
): { state: TimerState; event: SessionEvent | null } {
  if (state.status !== 'running' || state.endsAt === undefined || now < state.endsAt) {
    return { state, event: null };
  }
  const endedAt = state.endsAt;
  const event: SessionEvent = {
    kind: 'completed',
    mode: state.mode,
    startedAt: state.startedAt ?? endedAt - durationMs(state.mode, config),
    durationMs: durationMs(state.mode, config),
    taskId: state.activeTaskId,
  };
  const cycleCount = state.mode === 'focus' ? state.cycleCount + 1 : state.cycleCount;
  const mode = nextMode(state.mode, cycleCount, config.longBreakEvery);
  let next = toIdle(state, mode, cycleCount);
  if (autoStart) next = start(next, endedAt, config);
  return { state: next, event };
}

/** `mm:ss` (or `h:mm:ss` for long sessions). Rounds up so 0:00 appears only at the end. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
