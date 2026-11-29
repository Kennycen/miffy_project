import { z } from 'zod';

export const ASK_ERRORS = [
  'not_configured',
  'rate_limited',
  'bad_request',
  'upstream',
  'offline',
  'interrupted',
] as const;
export type AskError = (typeof ASK_ERRORS)[number];

export const chatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'miffy']),
  text: z.string().max(20_000),
  at: z.number(),
  error: z.enum(ASK_ERRORS).optional(),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;

const lines = z.array(z.string().max(120)).min(1).max(8);
export const linesCacheSchema = z.object({
  contextKey: z.string(),
  createdAt: z.number(),
  lines: z.object({ focus: lines, break: lines, idle: lines }),
});
export type LinesCache = z.infer<typeof linesCacheSchema>;

export const askStateSchema = z.object({
  messages: z.array(chatMessageSchema),
  lines: linesCacheSchema.optional(),
});
export type AskState = z.infer<typeof askStateSchema>;
