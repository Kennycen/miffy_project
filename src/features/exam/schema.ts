import { z } from 'zod';

export const examSchema = z.object({
  name: z.string().min(1).max(60),
  /** local yyyy-mm-dd */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  targetHours: z.number().min(1).max(500),
  createdAt: z.number(),
});
export type Exam = z.infer<typeof examSchema>;

export const examStateSchema = z.object({ exam: examSchema.optional() });
