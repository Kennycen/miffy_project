import { breakFrames } from './break';
import { celebrate } from './celebrate';
import { flower } from './flower';
import { focus } from './focus';
import { idle } from './idle';
import { wave } from './wave';

export type MascotState = 'idle' | 'focus' | 'break' | 'celebrate' | 'wave';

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
};

export const FLOWER_STAGES = flower;
export const SPRITE_SIZE = 32;
