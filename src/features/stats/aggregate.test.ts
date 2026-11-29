import { describe, expect, it } from 'vitest';
import type { SessionLog } from './schema';
import {
  completedFocusToday,
  heatLevel,
  heatmap,
  lastDays,
  minutesByDay,
  streak,
  totalsByTag,
  totalsByTask,
} from './aggregate';

const NOW = new Date(2026, 10, 29, 15, 0).getTime(); // Sun 29 Nov 2026, local time
const day = (offset: number, h = 10) => new Date(2026, 10, 29 + offset, h, 0).getTime();
let n = 0;
const log = (startedAt: number, minutes = 25, extra: Partial<SessionLog> = {}): SessionLog => ({
  id: String(n++),
  mode: 'focus',
  startedAt,
  durationMs: minutes * 60_000,
  completed: true,
  outcome: 'completed',
  ...extra,
});

describe('stats aggregation', () => {
  it('only counts completed focus sessions', () => {
    const sessions = [
      log(day(0)),
      log(day(0), 10, { completed: false, outcome: 'abandoned' }),
      log(day(0), 5, { mode: 'short' }),
    ];
    expect(completedFocusToday(sessions, NOW)).toHaveLength(1);
    expect(minutesByDay(sessions).get('2026-11-29')).toBe(25);
  });

  it('builds the last 7 days oldest first', () => {
    const days = lastDays([log(day(0)), log(day(-6), 50)], NOW);
    expect(days).toHaveLength(7);
    expect(days[0]).toMatchObject({ day: '2026-11-23', minutes: 50, label: 'Mon' });
    expect(days[6]).toMatchObject({ day: '2026-11-29', minutes: 25 });
  });

  it('heatmap has 16 Sunday-first weeks ending this week', () => {
    const grid = heatmap([log(day(0), 130)], NOW);
    expect(grid).toHaveLength(16);
    expect(grid.every((w) => w.length === 7)).toBe(true);
    const last = grid[15];
    expect(last[0]).toMatchObject({ day: '2026-11-29', level: 4, future: false });
    expect(last[1].future).toBe(true);
    expect([0, 1, 29, 30, 59, 60, 119, 120].map(heatLevel)).toEqual([0, 1, 1, 2, 2, 3, 3, 4]);
  });

  it('streak forgives single rest days but not two in a row', () => {
    // studied: -6, -5, (rest -4), -3, -2, (rest -1), today → one run of 5
    const s1 = [-6, -5, -3, -2, 0].map((d) => log(day(d)));
    expect(streak(s1, NOW)).toEqual({ current: 5, best: 5 });
    // two missed days (-4, -3) break the run
    const s2 = [-6, -5, -2, -1].map((d) => log(day(d)));
    expect(streak(s2, NOW)).toEqual({ current: 2, best: 2 });
    // nothing for 3 days → current resets, best remembered
    expect(streak([log(day(-5)), log(day(-4))], NOW)).toEqual({ current: 0, best: 2 });
    expect(streak([], NOW)).toEqual({ current: 0, best: 0 });
  });

  it('totals by task and tag', () => {
    const tasks = [
      {
        id: 'a',
        title: 'Bio',
        tag: { name: 'BIO', color: 'sage' as const },
        estSessions: 2,
        doneSessions: 0,
        completed: false,
        createdAt: 0,
        order: 0,
      },
      { id: 'b', title: 'Chem', estSessions: 1, doneSessions: 0, completed: false, createdAt: 0, order: 1 },
    ];
    const sessions = [
      log(day(0), 25, { taskId: 'a' }),
      log(day(-1), 50, { taskId: 'a' }),
      log(day(0), 25, { taskId: 'b' }),
    ];
    expect(totalsByTask(sessions, tasks)).toEqual([
      { id: 'a', title: 'Bio', minutes: 75 },
      { id: 'b', title: 'Chem', minutes: 25 },
    ]);
    expect(totalsByTag(sessions, tasks)).toEqual([{ name: 'BIO', minutes: 75, color: 'sage' }]);
  });
});
