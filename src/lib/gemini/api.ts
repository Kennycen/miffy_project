import { z } from 'zod';
import { studyContextSchema } from './prompt';

/** Request shapes shared by the browser (`features/ask`) and the route handlers (`app/api/mochi`). */
export const MESSAGE_MAX_CHARS = 1000;
export const MAX_TURNS = 10;

export const chatTurnSchema = z.object({
  role: z.enum(['user', 'mochi']),
  text: z.string().min(1).max(MESSAGE_MAX_CHARS),
});
export type ChatTurn = z.infer<typeof chatTurnSchema>;

export const chatRequestSchema = z.object({
  messages: z
    .array(chatTurnSchema)
    .min(1)
    .max(MAX_TURNS)
    .refine((m) => m[m.length - 1].role === 'user', 'last turn must be from the user'),
  context: studyContextSchema,
});
export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const linesRequestSchema = z.object({ context: studyContextSchema });

export type { StudyContext } from './prompt';
export type { LineBatch } from './lines';
