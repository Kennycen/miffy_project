import type { Animation, MascotState } from '../sprites';
import { breakFrames } from './sprites/break';
import { celebrate } from './sprites/celebrate';
import { focus } from './sprites/focus';
import { happy } from './sprites/happy';
import { idle } from './sprites/idle';
import { munch } from './sprites/munch';
import { peek } from './sprites/peek';
import { seed } from './sprites/seed';
import { sleepy } from './sprites/sleepy';
import { walk } from './sprites/walk';
import { wave } from './sprites/wave';

/** Pip's animations: same states, frame counts and speeds as the bunny's. */
export const HAMSTER_ANIMATIONS: Record<MascotState, Animation> = {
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

/** 16x16 sunflower seed Pip munches. */
export const SUNFLOWER_SEED = seed;
