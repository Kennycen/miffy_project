import { z } from 'zod';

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
