import type { Mode, Status } from '@/features/timer/engine';
import type { MascotState } from '@/features/mascot/sprites';

export interface MascotInputs {
  status: Status;
  mode: Mode;
  now: number;
  celebrateUntil: number;
  waveUntil: number;
  /** local hour 0–23; idle Mochi gets sleepy late at night */
  hour?: number;
}

export function isLateNight(hour: number): boolean {
  return hour >= 23 || hour < 5;
}

/** Timer state → which animation Mochi plays. Pure so it can be unit tested. */
export function deriveMascotState({ status, mode, now, celebrateUntil, waveUntil, hour }: MascotInputs): MascotState {
  if (now < celebrateUntil) return 'celebrate';
  if (now < waveUntil) return 'wave';
  if (status === 'running') return mode === 'focus' ? 'focus' : 'break';
  return hour !== undefined && isLateNight(hour) ? 'sleepy' : 'idle';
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
  sleepy: ['*yawn* It’s getting late…', 'Sleep helps memory too ♡', 'One more, then bed?'],
  abandoned: ['That’s okay. Let’s try again when you’re ready.'],
  paused: ['Taking a breather? No rush.', 'I’ll wait right here ♡'],
};

export function pickMessage(kind: keyof typeof MESSAGES, seed: number): string {
  const pool = MESSAGES[kind];
  return pool[Math.abs(Math.floor(seed)) % pool.length];
}
