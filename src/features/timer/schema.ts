import { z } from 'zod';

export const modeSchema = z.enum(['focus', 'short', 'long']);

const minutes = z.number().min(0.1).max(240);
export const durationsSchema = z.object({ focus: minutes, short: minutes, long: minutes });

export const timerStateSchema = z.object({
  mode: modeSchema,
  status: z.enum(['idle', 'running', 'paused']),
  endsAt: z.number().optional(),
  remainingMs: z.number().optional(),
  startedAt: z.number().optional(),
  cycleCount: z.number().int().min(0),
  activeTaskId: z.string().optional(),
});
