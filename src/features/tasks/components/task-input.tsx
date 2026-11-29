'use client';

import { useState, type FormEvent } from 'react';
import { TAG_COLORS, type TagColor } from '@/features/tasks/schema';
import { useTasksStore } from '@/features/tasks/store';
import { PixelButton } from '@/components/ui/pixel-button';
import { TAG_BG } from './tag-colors';

export function TaskInput() {
  const add = useTasksStore((s) => s.add);
  const [title, setTitle] = useState('');
  const [est, setEst] = useState(1);
  const [tag, setTag] = useState('');
  const [color, setColor] = useState<TagColor>('sky');
  const [more, setMore] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const id = add({ title, estSessions: est, tag: tag.trim() ? { name: tag.trim().slice(0, 40), color } : undefined });
    if (id) {
      setTitle('');
      setEst(1);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3" aria-label="Add a task">
      <div className="flex gap-2">
        <label htmlFor="new-task" className="sr-only">
          New task
        </label>
        <input
          id="new-task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="add a cozy little task…"
          maxLength={200}
          autoComplete="off"
          className="pixel-inset min-w-0 flex-1 bg-paper-2 px-3 py-2 text-base text-text placeholder:text-text-soft"
        />
        <PixelButton type="submit" variant="primary" icon="plus" aria-label="Add task" disabled={!title.trim()} />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-base">
        <div className="flex items-center gap-2">
          <span id="est-label">sessions</span>
          <div className="flex items-center" role="group" aria-labelledby="est-label">
            <button
              type="button"
              className="pixel-border-sm cursor-pointer bg-paper px-2 leading-6"
              onClick={() => setEst((v) => Math.max(1, v - 1))}
              aria-label="Fewer sessions"
            >
              −
            </button>
            <output className="w-8 text-center tabular-nums" aria-live="polite">
              {est}
            </output>
            <button
              type="button"
              className="pixel-border-sm cursor-pointer bg-paper px-2 leading-6"
              onClick={() => setEst((v) => Math.min(20, v + 1))}
              aria-label="More sessions"
            >
              +
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMore((v) => !v)}
          aria-expanded={more}
          className="cursor-pointer text-text-soft underline decoration-dotted underline-offset-4"
        >
          {more ? '− tag' : '+ course tag'}
        </button>
      </div>
      {more && (
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="new-tag" className="sr-only">
            Course tag
          </label>
          <input
            id="new-tag"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="e.g. BIO 101"
            maxLength={40}
            className="pixel-inset w-32 bg-paper-2 px-2 py-1 text-base text-text placeholder:text-text-soft"
          />
          <div role="radiogroup" aria-label="Tag color" className="flex gap-2">
            {TAG_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={color === c}
                aria-label={c}
                onClick={() => setColor(c)}
                className={`h-6 w-6 cursor-pointer ${TAG_BG[c]} ${color === c ? 'shadow-[0_0_0_3px_var(--line)]' : 'opacity-70 shadow-[0_0_0_2px_var(--line)]'}`}
              />
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
