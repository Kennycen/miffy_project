'use client';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useState } from 'react';
import { sortTasks, useTasksStore } from '@/store/useTasksStore';
import { TaskInput } from './TaskInput';
import { TaskItem } from './TaskItem';

export function TaskList({
  activeTaskId,
  onSetCurrent,
}: {
  activeTaskId?: string;
  onSetCurrent: (id: string | undefined) => void;
}) {
  const tasks = useTasksStore((s) => s.tasks);
  const reorder = useTasksStore((s) => s.reorder);
  const [showDone, setShowDone] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const sorted = sortTasks(tasks);
  const open = sorted.filter((t) => !t.completed);
  const done = sorted.filter((t) => t.completed);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) reorder(String(active.id), String(over.id));
  };

  return (
    <div className="flex flex-col gap-4">
      <TaskInput />
      <DndContext id="tasks-dnd" sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        {open.length === 0 ? (
          <p className="px-inset bg-paper-2 px-3 py-6 text-center text-text-soft">
            No tasks yet. Add one tiny thing to start ♡
          </p>
        ) : (
          <SortableContext items={open.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <ul className="flex flex-col gap-3" aria-label="Tasks">
              {open.map((t) => (
                <TaskItem key={t.id} task={t} isCurrent={t.id === activeTaskId} onSetCurrent={onSetCurrent} />
              ))}
            </ul>
          </SortableContext>
        )}
        {done.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setShowDone((v) => !v)}
              aria-expanded={showDone}
              className="cursor-pointer font-press text-[10px] text-text-soft"
            >
              {showDone ? '▾' : '▸'} DONE ({done.length})
            </button>
            {showDone && (
              <SortableContext items={done.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                <ul className="mt-3 flex flex-col gap-3" aria-label="Completed tasks">
                  {done.map((t) => (
                    <TaskItem key={t.id} task={t} isCurrent={false} onSetCurrent={onSetCurrent} />
                  ))}
                </ul>
              </SortableContext>
            )}
          </div>
        )}
      </DndContext>
    </div>
  );
}
