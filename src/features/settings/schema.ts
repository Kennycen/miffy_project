import { z } from 'zod';
import { COMPANION_IDS } from '@/lib/companion-ids';
import { SURPRISE_FREQUENCIES } from '@/features/mascot/surprise';
import { CHIMES } from '@/features/sound/channels';
import { durationsSchema } from '@/features/timer/schema';

export const THEMES = ['strawberry', 'matcha', 'blueberry', 'lavender', 'lemon', 'night'] as const;
export type Theme = (typeof THEMES)[number];

export const settingsSchema = z.object({
  theme: z.enum(THEMES),
  durations: durationsSchema,
  longBreakEvery: z.number().int().min(1).max(12),
  autoStartNext: z.boolean(),
  sound: z.object({
    enabled: z.boolean(),
    master: z.number().min(0).max(1),
    channels: z.record(z.string(), z.number().min(0).max(1)),
    chime: z.enum(CHIMES),
    ducking: z.boolean(),
  }),
  notifications: z.boolean(),
  dailyGoalMinutes: z.number().int().min(0).max(1440),
  /** how often Miffy pops up by surprise */
  surprises: z.enum(SURPRISE_FREQUENCIES),
  /** let Gemini write speech-bubble lines that fit what you're studying (needs GEMINI_API_KEY on the server) */
  smartLines: z.boolean(),
  /** which study companion lives in the room (see features/mascot/companions.ts) */
  companion: z.enum(COMPANION_IDS),
});
export type Settings = z.infer<typeof settingsSchema>;
