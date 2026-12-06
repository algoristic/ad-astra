import { z } from 'zod';
import { runtimeIdSchema, vec2Schema } from './common';

/** A party in phase 4a: the player or the antagonist. */
export const p4aFactionSchema = z.enum(['player', 'antagonist']);
export type P4aFaction = z.infer<typeof p4aFactionSchema>;

/** A world of the neighbouring system; positions in world units. */
export const p4aWorldSchema = z.object({
  id: runtimeIdSchema,
  position: vec2Schema,
  owner: p4aFactionSchema,
});
export type P4aWorld = z.infer<typeof p4aWorldSchema>;

/** Material and the one build queue of a party; `progressTicks` counts the ship in work. */
export const p4aEconomySchema = z.object({
  material: z.number().nonnegative(),
  queue: z.number().int().nonnegative(),
  progressTicks: z.number().int().nonnegative(),
});
export type P4aEconomy = z.infer<typeof p4aEconomySchema>;

/**
 * A fleet. While `travel` is set it flies from `worldId` to `travel.to`; standing, it is at
 * `worldId`. `invading` marks an ordered invasion that the next tick decides.
 */
export const p4aFleetSchema = z.object({
  id: runtimeIdSchema,
  faction: p4aFactionSchema,
  worldId: runtimeIdSchema,
  ships: z.number().int().min(1),
  travel: z
    .object({
      to: runtimeIdSchema,
      departedAtTick: z.number().int().nonnegative(),
      arrivesAtTick: z.number().int().nonnegative(),
    })
    .nullable(),
  invading: z.boolean(),
});
export type P4aFleet = z.infer<typeof p4aFleetSchema>;

/** Result of an auto-combat, kept for the HUD and the replay test. */
export const p4aCombatSchema = z.object({
  tick: z.number().int().nonnegative(),
  worldId: runtimeIdSchema,
  attacker: p4aFactionSchema,
  winner: p4aFactionSchema,
  attackerShips: z.number().int().nonnegative(),
  defenderShips: z.number().int().nonnegative(),
  attackerLosses: z.number().int().nonnegative(),
  defenderLosses: z.number().int().nonnegative(),
});
export type P4aCombat = z.infer<typeof p4aCombatSchema>;

export const p4aStateSchema = z.object({
  /** Ticks of phase 4a so far; travel and the build queue count in them. */
  elapsedTicks: z.number().int().nonnegative(),
  /** The antagonist of the run world (AD-9). */
  antagonistId: runtimeIdSchema,
  worlds: z.array(p4aWorldSchema),
  homes: z.object({ player: runtimeIdSchema, antagonist: runtimeIdSchema }),
  economy: z.object({ player: p4aEconomySchema, antagonist: p4aEconomySchema }),
  fleets: z.array(p4aFleetSchema),
  combats: z.array(p4aCombatSchema),
  outcome: z.enum(['running', 'won', 'lost']),
});
export type P4aState = z.infer<typeof p4aStateSchema>;
