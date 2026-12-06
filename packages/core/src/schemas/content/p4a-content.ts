import { z } from 'zod';
import { vec2Schema } from '../common';

/**
 * Grey phase 4a start values in GDD units (s, world units, world units/s), preliminary until E5.
 * The core converts them to ticks once.
 */
export const p4aContentSchema = z
  .object({
    /** Positions in world units; travel time = distance / `fleet.speed`. */
    worlds: z.object({ home: vec2Schema, antagonistHome: vec2Schema }),
    material: z.object({
      start: z.number().nonnegative(),
      perSecond: z.number().nonnegative(),
    }),
    ship: z.object({
      cost: z.number().positive(),
      buildSeconds: z.number().positive(),
      combatPower: z.number().positive(),
    }),
    fleet: z.object({
      /** Most ships of a party, built and in the queue together. */
      maxShips: z.number().int().min(1),
      speed: z.number().positive(),
    }),
    supply: z.object({
      /** Supply factor 1 within this travel time of the own home world, else `farFactor`. */
      rangeSeconds: z.number().nonnegative(),
      farFactor: z.number().positive().max(1),
    }),
    combat: z.object({
      randomFactor: z.object({ min: z.number().positive(), max: z.number().positive() }),
      /** Share of K_loser / K_winner of its ships that the winner loses (M9: 50 %). */
      lossShare: z.number().min(0).max(1),
    }),
    antagonist: z.object({
      startShips: z.number().int().nonnegative(),
      /** Ships that stay at home; only the ships beyond attack. */
      defenders: z.number().int().nonnegative(),
      attackMinShips: z.number().int().min(1),
      /** The attack starts once its K is at least this multiple of the player's home fleet K. */
      attackRatio: z.number().positive(),
    }),
  })
  .refine((c) => c.combat.randomFactor.min <= c.combat.randomFactor.max, {
    message: 'randomFactor.min must not exceed randomFactor.max',
  })
  .refine((c) => c.antagonist.startShips <= c.fleet.maxShips, {
    message: 'startShips must not exceed maxShips',
  });
export type P4aContent = z.infer<typeof p4aContentSchema>;
