import { differenceInCalendarDays, parse } from 'date-fns';
import { minutesSince } from '@/features/stats/aggregate';
import type { SessionLog } from '@/features/stats/schema';
import type { Exam } from './schema';

export interface ExamPlan {
  daysLeft: number;
  studiedHours: number;
  remainingHours: number;
  /** focus sessions per day needed to hit the target (0 when done) */
  sessionsPerDay: number;
  reached: boolean;
  past: boolean;
}

/** Countdown + how many focus sessions a day it takes to reach `targetHours` by exam day. */
export function examPlan(exam: Exam, sessions: SessionLog[], focusMinutes: number, now: number): ExamPlan {
  const examDay = parse(exam.date, 'yyyy-MM-dd', new Date(now));
  const daysLeft = differenceInCalendarDays(examDay, new Date(now));
  const studiedHours = minutesSince(sessions, exam.createdAt) / 60;
  const remainingHours = Math.max(0, exam.targetHours - studiedHours);
  const reached = remainingHours === 0;
  const past = daysLeft < 0;
  // study days left include today, not exam day itself
  const studyDays = Math.max(1, daysLeft);
  const sessionsPerDay = reached || past ? 0 : Math.ceil((remainingHours * 60) / Math.max(1, focusMinutes) / studyDays);
  return { daysLeft, studiedHours, remainingHours, sessionsPerDay, reached, past };
}
