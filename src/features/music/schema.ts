import { z } from 'zod';

export const musicStateSchema = z.object({
  source: z.enum(['off', 'spotify', 'youtube']),
  focusPlaylist: z.string().max(300),
  breakPlaylist: z.string().max(300),
  youtubeUrl: z.string().max(300),
  autoSwitch: z.boolean(),
  pauseWithTimer: z.boolean(),
});
export type MusicState = z.infer<typeof musicStateSchema>;
