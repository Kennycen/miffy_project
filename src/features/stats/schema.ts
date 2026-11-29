import { z } from 'zod';
import { modeSchema } from '@/features/timer/schema';

export const sessionLogSchema = z.object({
  id: z.string(),
  taskId: z.string().optional(),
  mode: modeSchema,
  startedAt: z.number(),
  durationMs: z.number().min(0),
  completed: z.boolean(),
  /** how the session ended; only `completed` counts toward rewards */
  outcome: z.enum(['completed', 'skipped', 'abandoned']),
});
export type SessionLog = z.infer<typeof sessionLogSchema>;

export const statsStateSchema = z.object({
  sessions: z.array(sessionLogSchema),
  lastWaveDay: z.string().optional(),
  lastGoalDay: z.string().optional(),
});
