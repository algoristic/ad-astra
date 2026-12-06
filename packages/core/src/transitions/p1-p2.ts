import { z } from 'zod';

/**
 * Carryover 1→2 (AD-8) in GDD terms: bonus part levels for phase 2. Grey until E2, which
 * computes it from the GDD table; contains no types of phase 2.
 */
export const p1P2CarryoverSchema = z.object({
  bonusPartLevels: z.number().int().nonnegative(),
});
export type P1P2Carryover = z.infer<typeof p1P2CarryoverSchema>;
