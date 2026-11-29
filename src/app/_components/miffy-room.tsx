'use client';

import { useRef, useState } from 'react';
import { PixelButton } from '@/components/ui/pixel-button';
import { PixelIcon } from '@/components/ui/pixel-icon';
import { PixelProgress } from '@/components/ui/pixel-progress';
import { Mascot, SpeechBubble } from '@/features/mascot/components/mascot';
import { SpriteCanvas } from '@/features/mascot/components/sprite-canvas';
import { FLOWER_STAGES, type MascotState } from '@/features/mascot/sprites';
import { useMascotStore } from '@/features/mascot/store';
import { useWander } from '@/features/mascot/use-wander';
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion';
import { RoomDecor } from '@/features/room/components/room-decor';
import { RoomShop } from '@/features/room/components/room-shop';
import { useRoomStore } from '@/features/room/store';
import { useCompanion } from '@/features/mascot/use-companion';

const SPARKLES = [
  { left: '18%', top: '18%', delay: '0s' },
  { left: '78%', top: '24%', delay: '0.4s' },
  { left: '30%', top: '6%', delay: '0.8s' },
  { left: '66%', top: '8%', delay: '0.2s' },
  { left: '86%', top: '52%', delay: '0.6s' },
];

/** The companion's room: wall, floor, decor bought with stars, the flower that grows with today's sessions. */
export function MiffyRoom({
  state,
  message,
  sessionsToday,
  minutesToday,
  dailyGoal,
  now,
}: {
  state: MascotState;
  message: string;
  sessionsToday: number;
  minutesToday: number;
  dailyGoal: number;
  now: number;
}) {
  const { name } = useCompanion();
  const stage = Math.min(FLOWER_STAGES.length - 1, sessionsToday);
  const stars = useRoomStore((s) => s.stars);
  const [shopOpen, setShopOpen] = useState(false);
  const [hearts, setHearts] = useState(0);
  // hearts float away with a CSS animation; without motion they'd stay stuck, so skip them
  const reduced = useReducedMotion();
  const miffyRef = useRef<HTMLButtonElement>(null);
  const wander = useWander(state === 'idle', miffyRef);
  const shown: MascotState = wander.walking && state === 'idle' ? 'walk' : state;

  const pet = () => {
    useMascotStore.getState().pet(Date.now());
    setHearts((h) => h + 1);
  };
  const giveTreat = () => {
    if (useRoomStore.getState().spend(1)) useMascotStore.getState().feed(Date.now());
  };

  return (
    <div className="flex flex-col">
      <div className="relative h-72 overflow-hidden" aria-label={`${name}’s room`}>
        {/* wallpaper bands */}
        <div aria-hidden className="absolute inset-0 flex flex-col">
          <div className="h-1/3" style={{ background: 'var(--sky-1)' }} />
          <div className="h-1/3" style={{ background: 'var(--sky-2)' }} />
          <div className="h-1/3" style={{ background: 'var(--sky-3)' }} />
        </div>
        <RoomDecor layer="back" now={now} />
        {/* floor */}
        <div aria-hidden className="absolute right-0 bottom-0 left-0 h-14 border-t-4 border-line bg-ground">
          <div className="mt-2 flex gap-6 px-4">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className="block h-1 w-2 bg-ground-2" style={{ marginTop: (i % 3) * 6 }} />
            ))}
          </div>
        </div>
        <RoomDecor layer="under" now={now} />
        <div className="absolute bottom-10 left-[17%]">
          <SpriteCanvas frame={FLOWER_STAGES[stage]} scale={4} label={`Flower at growth stage ${stage} of 4`} />
        </div>
        <RoomDecor layer="floor" now={now} />
        <button
          ref={miffyRef}
          type="button"
          aria-label={`Pet ${name}`}
          onClick={pet}
          className="absolute bottom-9 -translate-x-1/2 cursor-pointer"
          style={{
            left: `${wander.x}%`,
            transition: wander.durationMs ? `left ${wander.durationMs}ms steps(${wander.steps})` : undefined,
          }}
        >
          <span className="block" style={wander.facing === 'left' ? { transform: 'scaleX(-1)' } : undefined}>
            <Mascot state={shown} scale={5} />
          </span>
          {hearts > 0 && !reduced && (
            <span
              key={hearts}
              data-testid="pet-hearts"
              aria-hidden
              className="pointer-events-none absolute -top-2 left-1/2 flex gap-3 text-berry"
            >
              <PixelIcon name="heart" size={16} className="animate-rise" />
              <PixelIcon name="heart" size={12} className="animate-rise [animation-delay:150ms]" />
            </span>
          )}
        </button>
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
        <div className="flex flex-wrap items-center justify-between gap-2 text-base">
          <span>
            today: <strong className="tabular-nums">{Math.round(minutesToday)}</strong>
            {dailyGoal > 0 && <span className="text-text-soft"> / {dailyGoal} min</span>}
            <span className="text-text-soft">
              {' '}
              ({sessionsToday} {sessionsToday === 1 ? 'session' : 'sessions'})
            </span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <PixelButton size="sm" icon="heart" onClick={giveTreat} disabled={stars < 1} aria-describedby="treat-note">
              Give a treat (1★)
            </PixelButton>
            <PixelButton size="sm" icon="star" onClick={() => setShopOpen(true)}>
              Decorate ({stars} ★)
            </PixelButton>
          </div>
        </div>
        {stars < 1 && (
          <p id="treat-note" className="text-sm text-text-soft sm:text-right">
            Earn a star first ♡
          </p>
        )}
        {dailyGoal > 0 && <PixelProgress value={minutesToday / dailyGoal} label="Daily goal progress" />}
      </div>
      <RoomShop open={shopOpen} onClose={() => setShopOpen(false)} />
    </div>
  );
}
