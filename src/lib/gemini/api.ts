import { z } from 'zod';
import { COMPANION_IDS, DEFAULT_COMPANION } from '@/lib/companion-ids';
import { studyContextSchema } from './prompt';

/** Which companion's persona answers. Only known ids, so nothing from the request reaches the filesystem. */
const companionSchema = z.enum(COMPANION_IDS).default(DEFAULT_COMPANION);

/** Request shapes shared by the browser (`features/ask`) and the route handlers (`app/api/miffy`). */
export const MESSAGE_MAX_CHARS = 1000;
export const MAX_TURNS = 10;

export const chatTurnSchema = z.object({
  role: z.enum(['user', 'miffy']),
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
  companion: companionSchema,
});
export type ChatRequest = z.input<typeof chatRequestSchema>;

export const linesRequestSchema = z.object({ context: studyContextSchema, companion: companionSchema });

export type { StudyContext } from './prompt';
export type { LineBatch } from './lines';
