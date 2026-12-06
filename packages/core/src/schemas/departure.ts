import { z } from 'zod';
import { valuesSchema } from './species';

const points = z.number().int();

/**
 * Departure choices of the player (AD-8): the distribution of the transition's base points. The
 * core rejects negative values and wrong sums with `run.departure.points`.
 */
export const departureChoicesSchema = z.object({
  ascensionPath: z.object({ biology: points, ingenuity: points }),
  values: z.object({ military: points, economy: points }).optional(),
  /** Choice of the values axis at 3→4a, only when military and economy are tied. */
  valuesChoice: valuesSchema.optional(),
});
export type DepartureChoices = z.infer<typeof departureChoicesSchema>;

/** Base points a transition credits, per point system. */
export const transitionBasePointsSchema = z.object({
  ascensionPath: z.number().int().nonnegative(),
  values: z.number().int().nonnegative(),
});
export type TransitionBasePoints = z.infer<typeof transitionBasePointsSchema>;

/** Answer of a phase to "departure possible?"; a refusal carries a text key, never display text. */
export const departureStatusSchema = z.discriminatedUnion('ready', [
  z.object({
    ready: z.literal(true),
    basePoints: transitionBasePointsSchema,
    /** 3→4a: military and economy are tied, the player chooses the values axis. */
    valuesTie: z.boolean().optional(),
  }),
  z.object({
    ready: z.literal(false),
    reason: z.string(),
    params: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  }),
]);
export type DepartureStatus = z.infer<typeof departureStatusSchema>;
