import { z } from 'zod';

export const THEMES = ['strawberry', 'matcha', 'blueberry', 'lavender', 'lemon', 'night'] as const;
export type Theme = (typeof THEMES)[number];

export const modeSchema = z.enum(['focus', 'short', 'long']);

const minutes = z.number().min(0.1).max(240);

export const durationsSchema = z.object({ focus: minutes, short: minutes, long: minutes });

export const settingsSchema = z.object({
  theme: z.enum(THEMES),
  durations: durationsSchema,
  longBreakEvery: z.number().int().min(1).max(12),
  autoStartNext: z.boolean(),
  sound: z.object({
    enabled: z.boolean(),
    master: z.number().min(0).max(1),
    channels: z.record(z.string(), z.number().min(0).max(1)),
  }),
  notifications: z.boolean(),
  dailyGoalMinutes: z.number().int().min(0).max(1440),
});
export type Settings = z.infer<typeof settingsSchema>;

export const timerStateSchema = z.object({
  mode: modeSchema,
  status: z.enum(['idle', 'running', 'paused']),
  endsAt: z.number().optional(),
  remainingMs: z.number().optional(),
  startedAt: z.number().optional(),
  cycleCount: z.number().int().min(0),
  activeTaskId: z.string().optional(),
});

export const TAG_COLORS = ['blush', 'peach', 'butter', 'sage', 'sky', 'lavender'] as const;
export type TagColor = (typeof TAG_COLORS)[number];

export const taskSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(200),
  tag: z.object({ name: z.string().min(1).max(40), color: z.enum(TAG_COLORS) }).optional(),
  estSessions: z.number().int().min(1).max(20),
  doneSessions: z.number().int().min(0),
  completed: z.boolean(),
  createdAt: z.number(),
  order: z.number(),
});
export type Task = z.infer<typeof taskSchema>;

export const tasksStateSchema = z.object({ tasks: z.array(taskSchema) });

export const sessionLogSchema = z.object({
  id: z.string(),
  taskId: z.string().optional(),
  mode: modeSchema,
  startedAt: z.number(),
  durationMs: z.number().min(0),
  completed: z.boolean(),
  /** why an incomplete session ended */
  outcome: z.enum(['completed', 'skipped', 'abandoned']),
});
export type SessionLog = z.infer<typeof sessionLogSchema>;

export const statsStateSchema = z.object({
  sessions: z.array(sessionLogSchema),
  lastWaveDay: z.string().optional(),
});
