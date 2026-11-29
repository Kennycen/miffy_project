import { z } from 'zod';

export const roomStateSchema = z.object({
  stars: z.number().int().min(0),
  owned: z.array(z.string()),
  placed: z.array(z.object({ itemId: z.string(), x: z.number(), y: z.number() })),
});
export type RoomState = z.infer<typeof roomStateSchema>;
