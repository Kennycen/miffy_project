'use client';

import { ANIMATIONS, type MascotState } from './sprites';
import { SpriteCanvas } from './SpriteCanvas';
import { useFrameTicker } from './useFrameTicker';

const LABEL: Record<MascotState, string> = {
  idle: 'Mochi the bunny, idling and blinking',
  focus: 'Mochi reading a little book',
  break: 'Mochi napping',
  celebrate: 'Mochi hopping with a heart',
  wave: 'Mochi waving hello',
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
        className="px-box-flat px-thin anim-pop max-w-[15rem] bg-paper px-3 py-2 text-base leading-snug text-text"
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
