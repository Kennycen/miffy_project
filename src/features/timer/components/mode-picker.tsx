'use client';

import { MODE_LABEL, type Mode } from '@/features/timer/engine';

const MODES: Mode[] = ['focus', 'short', 'long'];
const COLOR: Record<Mode, string> = { focus: 'bg-focus', short: 'bg-break', long: 'bg-long' };

export function ModePicker({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <div role="group" aria-label="Timer mode" className="flex flex-wrap justify-center gap-3">
      {MODES.map((m) => {
        const active = m === mode;
        return (
          <button
            key={m}
            type="button"
            aria-pressed={active}
            onClick={() => !active && onChange(m)}
            className={`pixel-box-sm pixel-press cursor-pointer px-3 py-1.5 text-base text-ink ${active ? COLOR[m] : 'bg-paper text-text'}`}
          >
            {MODE_LABEL[m]}
          </button>
        );
      })}
    </div>
  );
}
