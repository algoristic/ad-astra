import { z } from 'zod';

/** Carryover 2→3 (AD-8) in GDD terms: the number of gatherers (grey: the size of the group). */
export const p2P3CarryoverSchema = z.object({
  gatherers: z.number().int().nonnegative(),
});
export type P2P3Carryover = z.infer<typeof p2P3CarryoverSchema>;
