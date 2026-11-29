import { breakFrames } from './break';
import { celebrate } from './celebrate';
import { flower } from './flower';
import { focus } from './focus';
import { happy } from './happy';
import { idle } from './idle';
import { munch } from './munch';
import { peek } from './peek';
import { sleepy } from './sleepy';
import { strawberry } from './strawberry';
import { walk } from './walk';
import { wave } from './wave';

export type MascotState =
  'idle' | 'focus' | 'break' | 'celebrate' | 'wave' | 'sleepy' | 'walk' | 'happy' | 'munch' | 'peek';

export interface Animation {
  frames: string[][];
  /** frames per second for this state (kept slow and cozy, 2–6 fps) */
  fps: number;
}

export const ANIMATIONS: Record<MascotState, Animation> = {
  idle: { frames: idle, fps: 2 },
  focus: { frames: focus, fps: 2 },
  break: { frames: breakFrames, fps: 2 },
  celebrate: { frames: celebrate, fps: 6 },
  wave: { frames: wave, fps: 4 },
  sleepy: { frames: sleepy, fps: 1 },
  walk: { frames: walk, fps: 4 },
  happy: { frames: happy, fps: 4 },
  munch: { frames: munch, fps: 4 },
  peek: { frames: peek, fps: 2 },
};

export const FLOWER_STAGES = flower;
/** 16x16 treat Mochi munches. */
export const STRAWBERRY = strawberry;
export const SPRITE_SIZE = 32;
