'use client';

import { useId } from 'react';
import { sortTasks, useTasksStore } from '@/store/useTasksStore';

export function CurrentTaskPicker({
  activeTaskId,
  onChange,
}: {
  activeTaskId?: string;
  onChange: (id: string | undefined) => void;
}) {
  const id = useId();
  const tasks = useTasksStore((s) => s.tasks);
  const open = sortTasks(tasks).filter((t) => !t.completed || t.id === activeTaskId);
  return (
    <div className="flex w-full max-w-md flex-col gap-1">
      <label htmlFor={id} className="font-press text-[10px] text-text-soft">
        WORKING ON
      </label>
      <select
        id={id}
        value={activeTaskId ?? ''}
        onChange={(e) => onChange(e.target.value || undefined)}
        className="px-inset w-full cursor-pointer appearance-none bg-paper-2 px-3 py-2 text-base text-text"
      >
        <option value="">✿ just studying (no task)</option>
        {open.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title} ({t.doneSessions}/{t.estSessions})
          </option>
        ))}
      </select>
    </div>
  );
}
