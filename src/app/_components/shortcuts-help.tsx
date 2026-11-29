'use client';

import { useEffect, useState } from 'react';
import { PixelModal } from '@/components/ui/pixel-modal';
import { useCompanion } from '@/features/mascot/use-companion';

const shortcuts = (name: string) =>
  [
    ['Space', 'Start or pause the timer'],
    ['S', 'Skip to the next session'],
    ['R', 'Reset the current session'],
    ['/', `Ask ${name} a question`],
    ['?', 'Show these shortcuts'],
    ['Esc', 'Close a window'],
  ] as const;

/** Press "?" anywhere (outside text fields) to see keyboard shortcuts. */
export function ShortcutsHelp() {
  const { name } = useCompanion();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return;
      if (e.key === '?' && !document.querySelector('dialog[open]')) setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="cursor-pointer text-text-soft underline decoration-dotted underline-offset-4"
      >
        Keyboard shortcuts
      </button>
      <PixelModal open={open} onClose={() => setOpen(false)} title="keyboard shortcuts">
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3">
          {shortcuts(name).map(([key, what]) => (
            <div key={key} className="contents">
              <dt>
                <kbd className="pixel-border-sm inline-block min-w-12 bg-paper-2 px-2 py-1 text-center text-sm font-bold">
                  {key}
                </kbd>
              </dt>
              <dd>{what}</dd>
            </div>
          ))}
        </dl>
      </PixelModal>
    </>
  );
}
