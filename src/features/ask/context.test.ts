import { describe, expect, it } from 'vitest';
import { buildStudyContext, contextKey, LINES_MAX_AGE_MS, LINES_MIN_GAP_MS, shouldFetchLines } from './context';

// Tue 2026-12-01 21:40 local
const now = new Date(2026, 11, 1, 21, 40).getTime();
const task = { id: 't1', title: 'Read chapter 4', tag: { name: 'BIO 101', color: 'sage' as const } };

describe('buildStudyContext', () => {
  it('describes the timer, task, course, exam and today', () => {
    const ctx = buildStudyContext(
      {
        mode: 'focus',
        status: 'running',
        task,
        exam: { name: 'Bio midterm', date: '2026-12-04' },
        sessionsToday: 2,
        minutesToday: 50,
      },
      now,
    );
    expect(ctx).toMatchObject({
      mode: 'focus',
      status: 'running',
      task: 'Read chapter 4',
      course: 'BIO 101',
      exam: { name: 'Bio midterm', daysLeft: 3 },
      sessionsToday: 2,
      minutesToday: 50,
    });
    expect(ctx.localTime).toMatch(/Tue.*21:40/);
  });

  it('leaves out what it does not have', () => {
    const ctx = buildStudyContext({ mode: 'short', status: 'idle', sessionsToday: 0, minutesToday: 0 }, now);
    expect(ctx.task).toBeUndefined();
    expect(ctx.course).toBeUndefined();
    expect(ctx.exam).toBeUndefined();
  });
});

describe('contextKey', () => {
  const base = buildStudyContext({ mode: 'focus', status: 'running', task, sessionsToday: 0, minutesToday: 0 }, now);
  it('changes with the task, course or exam', () => {
    expect(contextKey(base)).not.toBe(contextKey({ ...base, task: 'Other' }));
    expect(contextKey(base)).not.toBe(contextKey({ ...base, course: 'CHEM' }));
    expect(contextKey(base)).not.toBe(contextKey({ ...base, exam: { name: 'Final', daysLeft: 9 } }));
  });
  it('changes with the companion, so a swap stops reusing the old voice', () => {
    expect(contextKey(base, 'hamster')).not.toBe(contextKey(base, 'miffy'));
    expect(contextKey(base)).toBe(contextKey(base, 'miffy'));
  });
  it('ignores the clock, mode and minutes', () => {
    expect(contextKey(base)).toBe(contextKey({ ...base, mode: 'short', localTime: 'x', minutesToday: 99 }));
  });
});

describe('shouldFetchLines', () => {
  const cache = { contextKey: 'a', createdAt: now, lines: { focus: ['x'], break: ['y'], idle: ['z'] } };
  it('fetches when there is no cache', () => {
    expect(shouldFetchLines(undefined, 'a', 0, now)).toBe(true);
  });
  it('fetches when the context changed', () => {
    expect(shouldFetchLines(cache, 'b', 0, now)).toBe(true);
  });
  it('fetches when the batch is older than 3 hours', () => {
    expect(LINES_MAX_AGE_MS).toBe(3 * 60 * 60_000);
    expect(shouldFetchLines(cache, 'a', 0, now + LINES_MAX_AGE_MS + 1)).toBe(true);
    expect(shouldFetchLines(cache, 'a', 0, now + 60_000)).toBe(false);
  });
  it('waits at least 10 minutes between requests', () => {
    expect(LINES_MIN_GAP_MS).toBe(10 * 60_000);
    expect(shouldFetchLines(cache, 'b', now - 60_000, now)).toBe(false);
    expect(shouldFetchLines(cache, 'b', now - LINES_MIN_GAP_MS - 1, now)).toBe(true);
  });
});
