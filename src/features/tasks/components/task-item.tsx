'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useState } from 'react';
import type { Task } from '@/features/tasks/schema';
import { useTasksStore } from '@/features/tasks/store';
import { PixelIcon } from '@/components/ui/pixel-icon';
import { TAG_BG } from './tag-colors';

function Pips({ done, est }: { done: number; est: number }) {
  const total = Math.max(est, done);
  return (
    <span
      className="flex flex-wrap gap-0.5 text-accent-strong"
      role="img"
      aria-label={`${done} of ${est} sessions done`}
    >
      {Array.from({ length: total }, (_, i) => (
        <PixelIcon key={i} name={i < done ? 'heart' : 'heartOutline'} size={12} />
      ))}
    </span>
  );
}

export function TaskItem({
  task,
  isCurrent,
  onSetCurrent,
}: {
  task: Task;
  isCurrent: boolean;
  onSetCurrent: (id: string | undefined) => void;
}) {
  const { update, remove, toggle } = useTasksStore.getState();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: task.completed,
  });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  const save = () => {
    const t = draft.trim();
    if (t) update(task.id, { title: t.slice(0, 200) });
    else setDraft(task.title);
    setEditing(false);
  };

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`pixel-border-sm flex items-center gap-2 bg-paper px-2 py-2 ${isDragging ? 'relative z-10 opacity-90' : ''} ${isCurrent ? 'bg-paper-2 outline-4 outline-offset-0 outline-accent' : ''}`}
      data-testid="task-item"
    >
      {!task.completed && (
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${task.title}`}
          className="cursor-grab touch-none p-1 text-text-soft active:cursor-grabbing"
        >
          <PixelIcon name="grip" size={12} />
        </button>
      )}
      <button
        type="button"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={`Mark "${task.title}" ${task.completed ? 'not done' : 'done'}`}
        onClick={() => {
          toggle(task.id);
          if (!task.completed && isCurrent) onSetCurrent(undefined);
        }}
        className={`grid h-6 w-6 shrink-0 cursor-pointer place-items-center shadow-[0_0_0_2px_var(--line)] ${task.completed ? 'bg-break text-ink' : 'bg-paper-2'}`}
      >
        {task.completed && <PixelIcon name="check" size={14} />}
      </button>

      <div className="min-w-0 flex-1">
        {editing ? (
          <input
            autoFocus
            value={draft}
            aria-label="Edit task title"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={save}
            onKeyDown={(e) => {
              if (e.key === 'Enter') save();
              if (e.key === 'Escape') {
                setDraft(task.title);
                setEditing(false);
              }
            }}
            maxLength={200}
            className="pixel-inset w-full bg-paper-2 px-2 py-0.5 text-base text-text"
          />
        ) : (
          <p
            className={`truncate text-base ${task.completed ? 'text-text-soft line-through' : ''}`}
            onDoubleClick={() => setEditing(true)}
          >
            {task.title}
          </p>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {task.tag && (
            <span
              className={`px-1.5 font-press text-[9px] leading-4 text-ink shadow-[0_0_0_2px_var(--line)] ${TAG_BG[task.tag.color]}`}
            >
              {task.tag.name}
            </span>
          )}
          <Pips done={task.doneSessions} est={task.estSessions} />
        </div>
      </div>

      {!task.completed && (
        <button
          type="button"
          onClick={() => onSetCurrent(isCurrent ? undefined : task.id)}
          aria-pressed={isCurrent}
          aria-label={isCurrent ? `Stop working on ${task.title}` : `Work on ${task.title}`}
          title={isCurrent ? 'Current task' : 'Set as current task'}
          className={`cursor-pointer p-1 ${isCurrent ? 'text-accent-strong' : 'text-text-soft'}`}
        >
          <PixelIcon name={isCurrent ? 'star' : 'starOutline'} size={16} />
        </button>
      )}
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label={`Edit ${task.title}`}
        className="cursor-pointer p-1 text-text-soft"
      >
        <PixelIcon name="pencil" size={14} />
      </button>
      <button
        type="button"
        onClick={() => {
          if (isCurrent) onSetCurrent(undefined);
          remove(task.id);
        }}
        aria-label={`Delete ${task.title}`}
        className="cursor-pointer p-1 text-text-soft hover:text-berry"
      >
        <PixelIcon name="trash" size={14} />
      </button>
    </li>
  );
}
