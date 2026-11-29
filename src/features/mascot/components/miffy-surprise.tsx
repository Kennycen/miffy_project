'use client';

import { useEffect, useState } from 'react';
import { PixelButton } from '@/components/ui/pixel-button';
import { PixelIcon } from '@/components/ui/pixel-icon';
import { useOnboardingStore } from '@/features/onboarding/store';
import { useRoomStore } from '@/features/room/store';
import { useSettingsStore } from '@/features/settings/store';
import { useReducedMotion } from '@/lib/hooks/use-reduced-motion';
import { usePlayStore } from '../play-store';
import type { MascotState } from '../sprites';
import {
  canShowSurprise,
  nextSurpriseAt,
  PEEKABOO_HOP_MS,
  PEEKABOO_HOP_MS_REDUCED,
  PEEKABOO_ROUND_MS,
  pickSurprise,
  SURPRISE_IDLE_MS,
  type SurpriseKind,
} from '../surprise';
import { useSurpriseStore } from '../surprise-store';
import { Mascot, SpeechBubble } from './mascot';
import { useCompanion } from '../use-companion';

const CHECK_EVERY_MS = 5000;
const RETRY_BLOCKED_MS = 30_000;
const GOODBYE_MS = 2200;
/** burrow positions across the stage */
const BURROWS = ['20%', '50%', '80%'];

const OPENING: Record<SurpriseKind, string> = {
  peekaboo: 'Peekaboo! Can you catch me?',
  boop: 'Psst… boop my nose?',
  stretch: 'Stretch break! Roll your shoulders back~',
  water: 'Sip of water? Your brain will thank you ♡',
};

/**
 * The companion pops into the middle of the screen now and then (Settings → Companion).
 * Mounted once in the app shell; never takes focus and never shows over a dialog.
 */
export function MiffySurprise({ rand = Math.random }: { rand?: () => number }) {
  const frequency = useSettingsStore((s) => s.surprises);
  const open = useSurpriseStore((s) => s.open);
  const [round, setRound] = useState(0);

  // scheduler: check every few seconds whether it's time
  useEffect(() => {
    let next = nextSurpriseAt(Date.now(), frequency, rand);
    if (next === null) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      if (next === null || now < next) return;
      const ok = canShowSurprise({
        onboardingDone: useOnboardingStore.getState().done,
        dialogOpen: document.querySelector('dialog[open]') !== null,
        hidden: document.hidden,
        surpriseOpen: useSurpriseStore.getState().open !== null,
      });
      if (!ok) {
        next = now + RETRY_BLOCKED_MS;
        return;
      }
      useSurpriseStore.getState().show(pickSurprise(rand, { canEarnStar: usePlayStore.getState().canCatch(now) }));
      setRound((r) => r + 1);
      next = nextSurpriseAt(now, frequency, rand);
    }, CHECK_EVERY_MS);
    return () => window.clearInterval(id);
  }, [frequency, rand]);

  if (!open) return null;
  return <SurpriseWindow key={`${open}-${round}`} kind={open} rand={rand} />;
}

function SurpriseWindow({ kind, rand }: { kind: SurpriseKind; rand: () => number }) {
  const { name } = useCompanion();
  const reduced = useReducedMotion();
  const close = useSurpriseStore((s) => s.close);
  const [text, setText] = useState(OPENING[kind]);
  const [mood, setMood] = useState<MascotState>(kind === 'peekaboo' ? 'peek' : kind === 'boop' ? 'idle' : 'wave');
  const [done, setDone] = useState(false);
  const [slot, setSlot] = useState(1);
  const [hearts, setHearts] = useState(0);

  // Esc closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  // leave on our own: after a goodbye, or when ignored
  useEffect(() => {
    if (done) {
      const id = window.setTimeout(close, GOODBYE_MS);
      return () => window.clearTimeout(id);
    }
    const ms = kind === 'peekaboo' ? PEEKABOO_ROUND_MS : SURPRISE_IDLE_MS;
    const id = window.setTimeout(() => {
      if (kind === 'peekaboo') {
        setText('Hehe, next time!');
        setMood('wave');
        setDone(true);
      } else close();
    }, ms);
    return () => window.clearTimeout(id);
  }, [done, kind, close]);

  // peekaboo: hop between the three burrows
  useEffect(() => {
    if (kind !== 'peekaboo' || done) return;
    const id = window.setInterval(
      () => setSlot((s) => (s + 1 + Math.floor(rand() * 2)) % 3),
      reduced ? PEEKABOO_HOP_MS_REDUCED : PEEKABOO_HOP_MS,
    );
    return () => window.clearInterval(id);
  }, [kind, done, rand, reduced]);

  const cheer = (line: string) => {
    setText(line);
    setMood('happy');
    setHearts((h) => h + 1);
    setDone(true);
  };

  const catchMiffy = () => {
    const now = Date.now();
    if (usePlayStore.getState().recordCatch(now)) {
      useRoomStore.getState().earn(1);
      cheer('Gotcha! +1★');
    } else cheer('Gotcha! ♡');
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-40 grid place-items-center p-4">
      <p className="sr-only" aria-live="polite">
        {name} popped in!
      </p>
      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby="surprise-title"
        className="pointer-events-auto pixel-box flex w-[min(92vw,26rem)] animate-pop flex-col bg-paper"
      >
        <header className="flex items-center justify-between border-b-4 border-line bg-accent px-3 py-1.5 text-accent-text">
          <h2 id="surprise-title" className="font-pixel text-base leading-none">
            {name.toLowerCase()}.exe
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="pixel-border-sm cursor-pointer bg-paper p-1 text-text"
          >
            <PixelIcon name="close" size={12} />
          </button>
        </header>

        <div className="flex flex-col items-center gap-4 px-4 pt-4 pb-5">
          <SpeechBubble text={text} />

          <div className="relative pixel-inset h-56 w-full overflow-hidden">
            {/* a tiny stage that matches Miffy's room */}
            <div aria-hidden className="absolute inset-0 flex flex-col">
              <div className="h-1/3" style={{ background: 'var(--sky-1)' }} />
              <div className="h-1/3" style={{ background: 'var(--sky-2)' }} />
              <div className="h-1/3" style={{ background: 'var(--sky-3)' }} />
            </div>
            <div aria-hidden className="absolute right-0 bottom-0 left-0 h-14 border-t-4 border-line bg-ground" />

            {kind === 'peekaboo' && !done ? (
              <div role="group" aria-label="Three burrows">
                {BURROWS.map((left, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={i === slot ? `Catch ${name}` : 'Empty burrow'}
                    onClick={i === slot ? catchMiffy : undefined}
                    className="absolute bottom-3 h-32 w-20 -translate-x-1/2 cursor-pointer sm:w-24"
                    style={{ left }}
                  >
                    {i === slot && (
                      <span key={slot} className="absolute bottom-6 left-1/2 block -translate-x-1/2 animate-pop">
                        <Mascot state="peek" scale={4} />
                      </span>
                    )}
                    {/* the burrow hole, in front of her */}
                    <span aria-hidden className="absolute right-2 bottom-3 left-2 h-4 bg-line" />
                    <span aria-hidden className="absolute right-0 bottom-4 left-0 h-2 bg-line" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
                <Mascot state={mood} scale={5} />
                {hearts > 0 && !reduced && (
                  <span
                    key={hearts}
                    aria-hidden
                    className="pointer-events-none absolute top-2 left-1/2 flex gap-3 text-berry"
                  >
                    <PixelIcon name="heart" size={16} className="animate-rise" />
                    <PixelIcon name="heart" size={12} className="animate-rise [animation-delay:150ms]" />
                  </span>
                )}
              </div>
            )}
          </div>

          {!done && kind === 'boop' && (
            <PixelButton variant="primary" icon="heart" onClick={() => cheer('Boop! Hehe ♡')}>
              Boop
            </PixelButton>
          )}
          {!done && (kind === 'stretch' || kind === 'water') && (
            <PixelButton
              variant="primary"
              onClick={() => cheer(kind === 'water' ? 'Yay, hydrated! ♡' : 'Ahh, much better ♡')}
            >
              Okay ♡
            </PixelButton>
          )}
        </div>
      </div>
    </div>
  );
}
