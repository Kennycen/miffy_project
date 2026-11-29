'use client';

import { FLOWER_STAGES, type MascotState } from '@/features/mascot/sprites';
import { Mascot, SpeechBubble } from '@/features/mascot/components/mascot';
import { SpriteCanvas } from '@/features/mascot/components/sprite-canvas';
import { PixelProgress } from '@/components/ui/pixel-progress';

const SPARKLES = [
  { left: '18%', top: '18%', delay: '0s' },
  { left: '78%', top: '24%', delay: '0.4s' },
  { left: '30%', top: '6%', delay: '0.8s' },
  { left: '66%', top: '8%', delay: '0.2s' },
  { left: '86%', top: '52%', delay: '0.6s' },
];
const STARS = [
  { left: '8%', top: '14%' },
  { left: '22%', top: '34%' },
  { left: '48%', top: '10%' },
  { left: '70%', top: '30%' },
  { left: '90%', top: '12%' },
];

/** Mochi's little corner: stepped sky, drifting cloud, ground, flower pot that grows with today's sessions. */
export function MochiScene({
  state,
  message,
  sessionsToday,
  minutesToday,
  dailyGoal,
}: {
  state: MascotState;
  message: string;
  sessionsToday: number;
  minutesToday: number;
  dailyGoal: number;
}) {
  const stage = Math.min(FLOWER_STAGES.length - 1, sessionsToday);
  return (
    <div className="flex flex-col">
      <div className="relative h-72 overflow-hidden" aria-label="Mochi's room">
        {/* stepped sky bands */}
        <div aria-hidden className="absolute inset-0 flex flex-col">
          <div className="h-1/3" style={{ background: 'var(--sky-1)' }} />
          <div className="h-1/3" style={{ background: 'var(--sky-2)' }} />
          <div className="h-1/3" style={{ background: 'var(--sky-3)' }} />
        </div>
        {/* stars in night theme, drifting cloud otherwise */}
        <div aria-hidden className="absolute inset-0 hidden in-data-[theme=night]:block">
          {STARS.map((s, i) => (
            <span
              key={i}
              className="absolute block h-1.5 w-1.5 animate-twinkle bg-butter"
              style={{ ...s, animationDelay: `${i * 0.3}s` }}
            />
          ))}
        </div>
        <div aria-hidden className="absolute top-6 left-0 w-full animate-drift in-data-[theme=night]:hidden">
          <div className="relative h-6 w-20">
            <span className="absolute top-2 left-0 block h-4 w-20 bg-paper" />
            <span className="absolute top-0 left-4 block h-2 w-10 bg-paper" />
          </div>
        </div>
        {/* ground */}
        <div aria-hidden className="absolute right-0 bottom-0 left-0 h-14 border-t-4 border-line bg-ground">
          <div className="mt-2 flex gap-6 px-4">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className="block h-1 w-2 bg-ground-2" style={{ marginTop: (i % 3) * 6 }} />
            ))}
          </div>
        </div>
        {/* flower pot */}
        <div className="absolute bottom-10 left-[12%]">
          <SpriteCanvas frame={FLOWER_STAGES[stage]} scale={4} label={`Flower at growth stage ${stage} of 4`} />
        </div>
        {/* Mochi + bubble */}
        <div className="absolute bottom-9 left-1/2 -translate-x-1/2">
          <Mascot state={state} scale={5} />
        </div>
        <div className="absolute top-3 left-1/2 ml-10">
          <SpeechBubble text={message} />
        </div>
        {state === 'celebrate' && (
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {SPARKLES.map((s, i) => (
              <span
                key={i}
                className="absolute block h-2 w-2 animate-twinkle bg-butter shadow-[0_0_0_2px_var(--line)]"
                style={{ left: s.left, top: s.top, animationDelay: s.delay }}
              />
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2 border-t-4 border-line bg-paper-2 px-4 py-3">
        <div className="flex items-baseline justify-between text-base">
          <span>
            today: <strong className="tabular-nums">{Math.round(minutesToday)}</strong>
            {dailyGoal > 0 && <span className="text-text-soft"> / {dailyGoal} min</span>}
          </span>
          <span className="text-text-soft">
            {sessionsToday} {sessionsToday === 1 ? 'session' : 'sessions'} ✿
          </span>
        </div>
        {dailyGoal > 0 && <PixelProgress value={minutesToday / dailyGoal} label="Daily goal progress" />}
      </div>
    </div>
  );
}
