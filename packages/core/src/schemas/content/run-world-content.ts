import { z } from 'zod';

export const runWorldContentSchema = z.object({
  rivalCount: z.number().int().nonnegative(),
});
export type RunWorldContent = z.infer<typeof runWorldContentSchema>;
