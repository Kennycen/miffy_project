'use client';

import { ANIMATIONS, type MascotState } from '../sprites';
import { SpriteCanvas } from './sprite-canvas';
import { useFrameTicker } from '../use-frame-ticker';

const LABEL: Record<MascotState, string> = {
  idle: 'Mochi the bunny, idling and blinking',
  focus: 'Mochi reading a little book',
  break: 'Mochi napping',
  celebrate: 'Mochi hopping with a heart',
  wave: 'Mochi waving hello',
  sleepy: 'Mochi yawning sleepily',
  walk: 'Mochi waddling around',
  happy: 'Mochi smiling happily',
  munch: 'Mochi munching a strawberry',
  peek: 'Mochi peeking out',
};

export function Mascot({ state, scale = 4 }: { state: MascotState; scale?: number }) {
  const anim = ANIMATIONS[state];
  const frame = useFrameTicker(anim.frames.length, anim.fps, state);
  return <SpriteCanvas frame={anim.frames[frame]} scale={scale} label={LABEL[state]} />;
}

/** Comic speech bubble in pixel style; announced politely to screen readers. */
export function SpeechBubble({ text }: { text: string }) {
  return (
    <div className="relative">
      <p
        key={text}
        aria-live="polite"
        className="pixel-border-sm max-w-[15rem] animate-pop bg-paper px-3 py-2 text-base leading-snug text-text"
      >
        {text}
      </p>
      {/* stepped tail */}
      <span aria-hidden className="absolute -bottom-[10px] left-6 block h-2 w-3 bg-line" />
      <span aria-hidden className="absolute -bottom-[6px] left-[26px] block h-1 w-1.5 bg-paper" />
      <span aria-hidden className="absolute -bottom-[14px] left-5 block h-1 w-1.5 bg-line" />
    </div>
  );
}
