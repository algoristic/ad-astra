import { z } from 'zod';

/**
 * Carryover 3→4a (AD-8) in GDD terms: material for phase 4a. Grey 0; the GDD calculation (50 % of
 * the supplies) comes with E4. Contains no types of phase 4a.
 */
export const p3P4aCarryoverSchema = z.object({
  material: z.number().nonnegative(),
});
export type P3P4aCarryover = z.infer<typeof p3P4aCarryoverSchema>;
