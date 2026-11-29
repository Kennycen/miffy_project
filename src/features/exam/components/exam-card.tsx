'use client';

import { useState, type FormEvent } from 'react';
import { PixelButton } from '@/components/ui/pixel-button';
import { PixelDigits } from '@/components/ui/pixel-digits';
import { PixelProgress } from '@/components/ui/pixel-progress';
import type { SessionLog } from '@/features/stats/schema';
import { examPlan } from '../plan';
import { useExamStore } from '../store';

function ExamForm({ onDone }: { onDone?: () => void }) {
  const { exam, setExam } = useExamStore();
  const [name, setName] = useState(exam?.name ?? '');
  const [date, setDate] = useState(exam?.date ?? '');
  const [hours, setHours] = useState(String(exam?.targetHours ?? 20));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const targetHours = Number(hours);
    if (!name.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !(targetHours >= 1)) return;
    setExam({ name: name.trim().slice(0, 60), date, targetHours: Math.min(500, targetHours) });
    onDone?.();
  };
  const field = 'pixel-inset w-full bg-paper-2 px-2 py-1 text-base text-text';
  return (
    <form onSubmit={submit} className="flex flex-col gap-3" aria-label="Exam details">
      <label className="flex flex-col gap-1">
        Exam
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Bio final"
          maxLength={60}
          className={field}
          required
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} required />
        </label>
        <label className="flex flex-col gap-1">
          Study goal (hours)
          <input
            type="number"
            min={1}
            max={500}
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className={field}
            required
          />
        </label>
      </div>
      <PixelButton type="submit" variant="primary" className="self-start">
        Save exam
      </PixelButton>
    </form>
  );
}

/** Exam mode: countdown + sessions per day needed to reach the study goal. */
export function ExamCard({
  sessions,
  focusMinutes,
  now,
}: {
  sessions: SessionLog[];
  focusMinutes: number;
  now: number;
}) {
  const { exam, clearExam } = useExamStore();
  const [editing, setEditing] = useState(false);
  if (!exam || editing) return <ExamForm onDone={() => setEditing(false)} />;
  const plan = examPlan(exam, sessions, focusMinutes, now);
  const progress = Math.min(1, plan.studiedHours / exam.targetHours);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end gap-4">
        <PixelDigits value={String(Math.max(0, plan.daysLeft))} cell={6} />
        <p className="pb-1">
          {plan.past ? 'days since' : plan.daysLeft === 1 ? 'day until' : 'days until'} <strong>{exam.name}</strong>
        </p>
      </div>
      <PixelProgress value={progress} label="Exam study goal progress" />
      <p>
        {plan.studiedHours.toFixed(1)} of {exam.targetHours} hours studied.{' '}
        {plan.reached
          ? 'Goal reached, amazing work ♡'
          : plan.past
            ? 'This exam has passed. Set the next one whenever you like.'
            : `About ${plan.sessionsPerDay} focus ${plan.sessionsPerDay === 1 ? 'session' : 'sessions'} a day gets you there.`}
      </p>
      <div className="flex gap-3">
        <PixelButton size="sm" icon="pencil" onClick={() => setEditing(true)}>
          Edit
        </PixelButton>
        <PixelButton size="sm" variant="ghost" onClick={clearExam}>
          Remove
        </PixelButton>
      </div>
    </div>
  );
}
