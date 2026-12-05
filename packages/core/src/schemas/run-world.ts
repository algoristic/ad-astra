import { z } from 'zod';
import { runtimeIdSchema, uint32Schema } from './common';

export const rivalPersonalitySchema = z.enum(['aggressive', 'trading', 'isolationist']);

/**
 * The run world lives across all phases (AD-9). `antagonist` is a single object, so there is
 * exactly one, and by definition it lives in the neighbouring system.
 */
export const runWorldSchema = z.object({
  seed: uint32Schema,
  rivals: z.array(
    z.object({
      id: runtimeIdSchema,
      personality: rivalPersonalitySchema,
    }),
  ),
  antagonist: z.object({
    id: runtimeIdSchema,
  }),
});
export type RunWorld = z.infer<typeof runWorldSchema>;
