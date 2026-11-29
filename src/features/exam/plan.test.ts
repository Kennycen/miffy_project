import { describe, expect, it } from 'vitest';
import type { SessionLog } from '@/features/stats/schema';
import { examPlan } from './plan';

const NOW = new Date(2026, 10, 29, 12).getTime();
const created = new Date(2026, 10, 20).getTime();
const exam = { name: 'Bio final', date: '2026-12-09', targetHours: 20, createdAt: created };
const s = (minutes: number, at = NOW - 3600_000, extra: Partial<SessionLog> = {}): SessionLog => ({
  id: String(Math.random()),
  mode: 'focus',
  startedAt: at,
  durationMs: minutes * 60_000,
  completed: true,
  outcome: 'completed',
  ...extra,
});

describe('exam plan', () => {
  it('counts days and sessions per day needed', () => {
    // 10h studied since the exam was set; 10h left over 10 days at 25-min sessions → 3/day
    const p = examPlan(exam, [s(600), s(120, created - 1000)], 25, NOW);
    expect(p.daysLeft).toBe(10);
    expect(p.studiedHours).toBe(10);
    expect(p.remainingHours).toBe(10);
    expect(p.sessionsPerDay).toBe(3);
    expect(p.reached).toBe(false);
  });
  it('handles goal reached and exams in the past', () => {
    expect(examPlan(exam, [s(1300)], 25, NOW)).toMatchObject({ reached: true, sessionsPerDay: 0 });
    expect(examPlan({ ...exam, date: '2026-11-01' }, [], 25, NOW)).toMatchObject({ past: true, sessionsPerDay: 0 });
    expect(examPlan({ ...exam, date: '2026-11-29' }, [], 25, NOW).sessionsPerDay).toBe(48); // today: 20h / 25m
  });
  it('ignores incomplete sessions', () => {
    expect(examPlan(exam, [s(600, NOW, { completed: false, outcome: 'abandoned' })], 25, NOW).studiedHours).toBe(0);
  });
});
