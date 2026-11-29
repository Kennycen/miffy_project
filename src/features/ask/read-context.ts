import { useExamStore } from '@/features/exam/store';
import { completedFocusToday } from '@/features/stats/aggregate';
import { useStatsStore } from '@/features/stats/store';
import { useTasksStore } from '@/features/tasks/store';
import { useTimerStore } from '@/features/timer/store';
import type { StudyContext } from '@/lib/gemini/api';
import { buildStudyContext } from './context';

/** Snapshot of the session from the other stores. Call it in handlers/effects (it takes `now`). */
export function readStudyContext(now: number): StudyContext {
  const timer = useTimerStore.getState();
  const task = useTasksStore.getState().tasks.find((t) => t.id === timer.activeTaskId);
  const today = completedFocusToday(useStatsStore.getState().sessions, now);
  const exam = useExamStore.getState().exam;
  return buildStudyContext(
    {
      mode: timer.mode,
      status: timer.status,
      task,
      exam,
      sessionsToday: today.length,
      minutesToday: today.reduce((m, s) => m + s.durationMs / 60_000, 0),
    },
    now,
  );
}
