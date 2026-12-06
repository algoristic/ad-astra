import { z } from 'zod';
import { runtimeIdSchema, steerDirectionSchema, vec2Schema } from './common';

/** The player's creature in phase 2. Headings in radians. */
export const p2LeaderSchema = z.object({
  id: runtimeIdSchema,
  position: vec2Schema,
  prevPosition: vec2Schema,
  heading: z.number(),
  prevHeading: z.number(),
});

/** A wild animal of the player's kind; once it joined, it follows the group. */
export const p2AnimalSchema = z.object({
  id: runtimeIdSchema,
  position: vec2Schema,
  prevPosition: vec2Schema,
  joined: z.boolean(),
});
export type P2Animal = z.infer<typeof p2AnimalSchema>;

export const p2InputSchema = z.object({
  thrust: z.number().min(0).max(1),
  turn: z.number().min(-1).max(1),
  steerDirection: steerDirectionSchema.nullable(),
});

export const p2StateSchema = z.object({
  map: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }),
  leader: p2LeaderSchema,
  input: p2InputSchema,
  animals: z.array(p2AnimalSchema),
  /** Ids of the joined animals in join order; each follows the one before, the first the leader. */
  group: z.array(runtimeIdSchema),
  /** Carryover from phase 1; the GDD calculation comes with E2. */
  bonusPartLevels: z.number().int().nonnegative(),
});
export type P2State = z.infer<typeof p2StateSchema>;
