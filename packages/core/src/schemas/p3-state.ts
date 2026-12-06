import { z } from 'zod';
import { runtimeIdSchema, vec2Schema } from './common';

/** Ages of phase 3: tribe, village, city. */
export const ageSchema = z.enum(['tribe', 'village', 'city']);
export type Age = z.infer<typeof ageSchema>;

/** A party in phase 3: the player or the rival. */
export const factionSchema = z.enum(['player', 'rival']);
export type Faction = z.infer<typeof factionSchema>;

/** A unit; positions in tiles. `order` is the move target, `null` while it stands. */
export const p3UnitSchema = z.object({
  id: runtimeIdSchema,
  faction: factionSchema,
  position: vec2Schema,
  prevPosition: vec2Schema,
  hitPoints: z.number(),
  order: vec2Schema.nullable(),
});
export type P3Unit = z.infer<typeof p3UnitSchema>;

/** `holdTicks` counts how long enemies alone have held the settlement. */
export const p3HomeSchema = z.object({
  id: runtimeIdSchema,
  position: vec2Schema,
  holdTicks: z.number().int().nonnegative(),
});

export const p3RivalSchema = z.object({
  /** Settlement id. */
  id: runtimeIdSchema,
  /** The rival of the run world (AD-9). */
  rivalId: runtimeIdSchema,
  position: vec2Schema,
  holdTicks: z.number().int().nonnegative(),
  takenOver: z.boolean(),
  /** Units the rival sends against the home settlement; the others defend. */
  attackerIds: z.array(runtimeIdSchema),
});

export const p3StateSchema = z.object({
  map: z.object({
    width: z.number().int().min(1),
    height: z.number().int().min(1),
  }),
  /** Ticks of phase 3 so far; the rival AI reads its timing from it. */
  elapsedTicks: z.number().int().nonnegative(),
  age: ageSchema,
  /** Carryover from phase 2. */
  gatherers: z.number().int().nonnegative(),
  units: z.array(p3UnitSchema),
  home: p3HomeSchema,
  rival: p3RivalSchema,
  outcome: z.enum(['running', 'lost']),
});
export type P3State = z.infer<typeof p3StateSchema>;
