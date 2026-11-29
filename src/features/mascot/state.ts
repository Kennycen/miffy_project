import type { Mode, Status } from '@/features/timer/engine';
import type { MascotState } from '@/features/mascot/sprites';
import { CHARACTER, type MessageKind } from './character';

export interface MascotInputs {
  status: Status;
  mode: Mode;
  now: number;
  celebrateUntil: number;
  waveUntil: number;
  /** petting / boop reaction window */
  happyUntil?: number;
  /** treat munching window */
  munchUntil?: number;
  /** local hour 0–23; idle Mochi gets sleepy late at night */
  hour?: number;
}

export function isLateNight(hour: number): boolean {
  return hour >= 23 || hour < 5;
}

/** Timer state → which animation Mochi plays. Pure so it can be unit tested. */
export function deriveMascotState({
  status,
  mode,
  now,
  celebrateUntil,
  waveUntil,
  happyUntil = 0,
  munchUntil = 0,
  hour,
}: MascotInputs): MascotState {
  if (now < celebrateUntil) return 'celebrate';
  if (now < munchUntil) return 'munch';
  if (now < happyUntil) return 'happy';
  if (now < waveUntil) return 'wave';
  if (status === 'running') return mode === 'focus' ? 'focus' : 'break';
  return hour !== undefined && isLateNight(hour) ? 'sleepy' : 'idle';
}

export type { MessageKind } from './character';

/** Kind, never-shaming lines; they live in `character.ts` so swapping the mascot is one file. */
export const MESSAGES: Record<MessageKind, readonly string[]> = CHARACTER.lines;

/**
 * Pick a line for this moment. With an `aiPool` (Gemini-written lines for this study context),
 * 2 of every 3 rotations use an AI line and the third a built-in one, so the mascot still sounds familiar.
 */
export function pickMessage(kind: MessageKind, seed: number, aiPool?: readonly string[]): string {
  const s = Math.abs(Math.floor(seed));
  if (aiPool && aiPool.length > 0 && s % 3 !== 2) return aiPool[s % aiPool.length];
  const pool = MESSAGES[kind];
  return pool[s % pool.length];
}
