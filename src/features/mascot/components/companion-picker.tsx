'use client';

import { useSettingsStore } from '@/features/settings/store';
import { COMPANION_IDS, COMPANIONS } from '../companions';
import { SpriteCanvas } from './sprite-canvas';

/** Settings → Companion: who lives in the room. Each card shows the companion's resting pose. */
export function CompanionPicker() {
  const picked = useSettingsStore((s) => s.companion);
  const update = useSettingsStore((s) => s.update);
  return (
    <div className="flex flex-col gap-2">
      <span id="companion-label">Study companion</span>
      <div role="radiogroup" aria-labelledby="companion-label" className="flex flex-wrap gap-3">
        {COMPANION_IDS.map((id) => {
          const c = COMPANIONS[id];
          const active = id === picked;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => update({ companion: id })}
              className={`flex cursor-pointer items-center gap-3 px-3 py-2 text-left ${
                active
                  ? '-translate-y-0.5 bg-accent text-accent-text shadow-[0_0_0_3px_var(--line),3px_5px_0_0_var(--shadow)]'
                  : 'bg-paper shadow-[0_0_0_2px_var(--line)]'
              }`}
            >
              <span className="bg-paper-2">
                <SpriteCanvas frame={c.animations.idle.frames[0]} legend={c.palette} scale={2} />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-pixel text-lg">{c.name}</span>
                <span className={`text-sm ${active ? '' : 'text-text-soft'}`}>the {c.species}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
