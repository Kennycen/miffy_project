import { differenceInCalendarDays, format, parse } from 'date-fns';
import { DEFAULT_COMPANION, type CompanionId } from '@/lib/companion-ids';
import type { StudyContext } from '@/lib/gemini/api';
import type { LinesCache } from './schema';

export const LINES_MAX_AGE_MS = 3 * 60 * 60_000;
export const LINES_MIN_GAP_MS = 10 * 60_000;

export interface StudyInputs {
  mode: StudyContext['mode'];
  status: StudyContext['status'];
  task?: { title: string; tag?: { name: string } };
  exam?: { name: string; date: string };
  sessionsToday: number;
  minutesToday: number;
}

/** What the mascot gets told about your session. Pure: pass `now` in. */
export function buildStudyContext(input: StudyInputs, now: number): StudyContext {
  const ctx: StudyContext = {
    localTime: format(now, 'EEE HH:mm'),
    mode: input.mode,
    status: input.status,
    sessionsToday: input.sessionsToday,
    minutesToday: Math.round(input.minutesToday),
  };
  if (input.task) ctx.task = input.task.title.slice(0, 200);
  if (input.task?.tag) ctx.course = input.task.tag.name.slice(0, 40);
  if (input.exam) {
    const daysLeft = differenceInCalendarDays(parse(input.exam.date, 'yyyy-MM-dd', new Date(now)), new Date(now));
    ctx.exam = { name: input.exam.name.slice(0, 60), daysLeft: Math.max(-365, Math.min(3650, daysLeft)) };
  }
  return ctx;
}

/** A batch of bubble lines is reused while the companion, task, course and exam stay the same. */
export function contextKey(ctx: StudyContext, companion: CompanionId = DEFAULT_COMPANION): string {
  const key = [ctx.task ?? '', ctx.course ?? '', ctx.exam?.name ?? ''];
  // the bunny's key stays as before so saved batches keep working
  return JSON.stringify(companion === DEFAULT_COMPANION ? key : [...key, companion]);
}

/** Ask for new lines only when the context changed or the batch is stale, and never more than every 10 min. */
export function shouldFetchLines(
  cache: LinesCache | undefined,
  key: string,
  lastRequestAt: number,
  now: number,
): boolean {
  if (now - lastRequestAt < LINES_MIN_GAP_MS) return false;
  if (!cache) return true;
  return cache.contextKey !== key || now - cache.createdAt > LINES_MAX_AGE_MS;
}
