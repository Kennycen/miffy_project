import { addDays, differenceInCalendarDays, format, startOfDay, startOfWeek, subDays } from 'date-fns';
import type { Task } from '@/features/tasks/schema';
import type { SessionLog } from './schema';

/** Local calendar day key, e.g. "2026-11-29". */
export function dayKey(ts: number | Date): string {
  return format(ts, 'yyyy-MM-dd');
}

function focusDone(sessions: SessionLog[]): SessionLog[] {
  return sessions.filter((s) => s.mode === 'focus' && s.completed);
}

/** Completed focus sessions that started on the same local day as `now`. */
export function completedFocusToday(sessions: SessionLog[], now: number): SessionLog[] {
  const today = dayKey(now);
  return focusDone(sessions).filter((s) => dayKey(s.startedAt) === today);
}

export function minutesByDay(sessions: SessionLog[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of focusDone(sessions)) {
    const k = dayKey(s.startedAt);
    map.set(k, (map.get(k) ?? 0) + s.durationMs / 60_000);
  }
  return map;
}

export function minutesSince(sessions: SessionLog[], since: number): number {
  return focusDone(sessions)
    .filter((s) => s.startedAt >= since)
    .reduce((m, s) => m + s.durationMs / 60_000, 0);
}

/** The last `n` days ending today, oldest first. */
export function lastDays(
  sessions: SessionLog[],
  now: number,
  n = 7,
): { day: string; label: string; minutes: number }[] {
  const byDay = minutesByDay(sessions);
  return Array.from({ length: n }, (_, i) => {
    const d = subDays(startOfDay(now), n - 1 - i);
    const k = dayKey(d);
    return { day: k, label: format(d, 'EEE'), minutes: byDay.get(k) ?? 0 };
  });
}

/** 0 = none, then 4 gentle intensity levels. */
export function heatLevel(minutes: number): 0 | 1 | 2 | 3 | 4 {
  if (minutes <= 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}

export interface HeatCell {
  day: string;
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4;
  future: boolean;
}

/** `weeks` columns (Sunday-first), the last one containing today. */
export function heatmap(sessions: SessionLog[], now: number, weeks = 16): HeatCell[][] {
  const byDay = minutesByDay(sessions);
  const today = startOfDay(now);
  const first = subDays(startOfWeek(today), (weeks - 1) * 7);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = addDays(first, w * 7 + d);
      const k = dayKey(date);
      const minutes = byDay.get(k) ?? 0;
      return { day: k, minutes, level: heatLevel(minutes), future: date > today };
    }),
  );
}

/**
 * Gentle streak: consecutive study days where a single rest day in between doesn't break
 * the run (two missed days in a row do). `current` stays alive through today and yesterday.
 */
export function streak(sessions: SessionLog[], now: number): { current: number; best: number } {
  const days = [...minutesByDay(sessions).keys()].sort();
  if (days.length === 0) return { current: 0, best: 0 };
  let best = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    const gap = differenceInCalendarDays(new Date(days[i]), new Date(days[i - 1]));
    run = gap <= 2 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  const sinceLast = differenceInCalendarDays(startOfDay(now), new Date(days[days.length - 1]));
  return { current: sinceLast <= 2 ? run : 0, best };
}

export function totalsByTask(sessions: SessionLog[], tasks: Task[]) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const map = new Map<string, number>();
  for (const s of focusDone(sessions)) {
    if (!s.taskId) continue;
    map.set(s.taskId, (map.get(s.taskId) ?? 0) + s.durationMs / 60_000);
  }
  return [...map.entries()]
    .map(([id, minutes]) => ({ id, title: byId.get(id)?.title ?? 'Deleted task', minutes }))
    .sort((a, b) => b.minutes - a.minutes);
}

export function totalsByTag(sessions: SessionLog[], tasks: Task[]) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const map = new Map<string, { minutes: number; color: NonNullable<Task['tag']>['color'] }>();
  for (const s of focusDone(sessions)) {
    const tag = s.taskId ? byId.get(s.taskId)?.tag : undefined;
    if (!tag) continue;
    const cur = map.get(tag.name);
    map.set(tag.name, { minutes: (cur?.minutes ?? 0) + s.durationMs / 60_000, color: tag.color });
  }
  return [...map.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.minutes - a.minutes);
}
