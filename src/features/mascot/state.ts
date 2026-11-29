import type { Mode, Status } from '@/features/timer/engine';
import type { MascotState } from '@/features/mascot/sprites';

export interface MascotInputs {
  status: Status;
  mode: Mode;
  now: number;
  celebrateUntil: number;
  waveUntil: number;
}

/** Timer state → which animation Mochi plays. Pure so it can be unit tested. */
export function deriveMascotState({ status, mode, now, celebrateUntil, waveUntil }: MascotInputs): MascotState {
  if (now < celebrateUntil) return 'celebrate';
  if (now < waveUntil) return 'wave';
  if (status === 'running') return mode === 'focus' ? 'focus' : 'break';
  return 'idle';
}

/** Kind, never-shaming lines. */
export const MESSAGES: Record<MascotState | 'abandoned' | 'paused', readonly string[]> = {
  idle: [
    'Ready when you are!',
    'One tiny step at a time.',
    'Pick a task and let’s go~',
    'Water break? Stay hydrated ♡',
    'You’ve got this!',
  ],
  focus: ['Reading with you…', 'Shh, cozy focus mode.', 'You’re doing great.', 'Little by little!'],
  break: ['Stretch those paws~', 'Zzz… rest is part of it.', 'Sip some tea ♡', 'Look out a window for a bit.'],
  celebrate: ['You did it!! ♡', 'Session complete! Yay!', 'So proud of you!', 'Another flower petal!'],
  wave: ['Hi hi! Welcome back ♡', 'Good to see you!'],
  abandoned: ['That’s okay. Let’s try again when you’re ready.'],
  paused: ['Taking a breather? No rush.', 'I’ll wait right here ♡'],
};

export function pickMessage(kind: keyof typeof MESSAGES, seed: number): string {
  const pool = MESSAGES[kind];
  return pool[Math.abs(Math.floor(seed)) % pool.length];
}
