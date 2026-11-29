'use client';

import { useState } from 'react';
import { PixelCard } from '@/components/ui/pixel-card';
import { PixelDigits } from '@/components/ui/pixel-digits';
import { PixelProgress } from '@/components/ui/pixel-progress';
import { ExamCard } from '@/features/exam/components/exam-card';
import { useSettingsStore } from '@/features/settings/store';
import { completedFocusToday, heatmap, lastDays, streak, totalsByTag, totalsByTask } from '@/features/stats/aggregate';
import { Heatmap } from '@/features/stats/components/heatmap';
import { TotalsList } from '@/features/stats/components/totals-list';
import { WeekChart } from '@/features/stats/components/week-chart';
import { useStatsStore } from '@/features/stats/store';
import { useTasksStore } from '@/features/tasks/store';

export function StatsView() {
  const [now] = useState(() => Date.now());
  const sessions = useStatsStore((s) => s.sessions);
  const tasks = useTasksStore((s) => s.tasks);
  const goal = useSettingsStore((s) => s.dailyGoalMinutes);
  const focusMinutes = useSettingsStore((s) => s.durations.focus);

  const today = completedFocusToday(sessions, now);
  const minutesToday = Math.round(today.reduce((m, s) => m + s.durationMs / 60_000, 0));
  const { current, best } = streak(sessions, now);

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 py-6 sm:px-6 lg:grid-cols-3">
      <PixelCard title="today.log" icon="☀" labelId="today-title">
        <div className="flex flex-col gap-4">
          <div className="flex items-end gap-3">
            <PixelDigits value={String(minutesToday)} cell={7} />
            <span className="pb-1 text-text-soft">minutes focused today</span>
          </div>
          {goal > 0 && <PixelProgress value={minutesToday / goal} label="Daily goal progress" />}
          <p>
            {today.length} {today.length === 1 ? 'session' : 'sessions'} done
            {goal > 0 ? `, goal is ${goal} min.` : '.'}
          </p>
        </div>
      </PixelCard>

      <PixelCard title="streak.txt" icon="✿" labelId="streak-title">
        <div className="flex flex-col gap-4">
          <div className="flex items-end gap-3">
            <PixelDigits value={String(current)} cell={7} />
            <span className="pb-1 text-text-soft">{current === 1 ? 'day' : 'days'} in a row</span>
          </div>
          <p>
            Best streak: {best} {best === 1 ? 'day' : 'days'}.
          </p>
          <p className="text-text-soft">One rest day never breaks your streak. Rest is part of studying.</p>
        </div>
      </PixelCard>

      <PixelCard title="exam.countdown" icon="✎" labelId="exam-title">
        <ExamCard sessions={sessions} focusMinutes={focusMinutes} now={now} />
      </PixelCard>

      <PixelCard title="week.chart" icon="▤" labelId="week-title" className="lg:col-span-2">
        <WeekChart days={lastDays(sessions, now)} goal={goal} />
      </PixelCard>

      <PixelCard title="by-course.txt" icon="◆" labelId="tags-title">
        <TotalsList
          rows={totalsByTag(sessions, tasks).map((t) => ({
            key: t.name,
            label: t.name,
            minutes: t.minutes,
            color: t.color,
          }))}
          empty="Tag tasks with a course to see time per course."
        />
      </PixelCard>

      <PixelCard title="heatmap.png" icon="▦" labelId="heat-title" className="lg:col-span-2">
        <Heatmap weeks={heatmap(sessions, now)} />
      </PixelCard>

      <PixelCard title="by-task.txt" icon="✓" labelId="task-title">
        <TotalsList
          rows={totalsByTask(sessions, tasks).map((t) => ({ key: t.id, label: t.title, minutes: t.minutes }))}
          empty="Pick a task before you start a session to track time per task."
        />
      </PixelCard>
    </div>
  );
}
