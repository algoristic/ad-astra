import { z } from 'zod';
import { kebabIdSchema } from '../common';

const range = z
  .object({ min: z.number().nonnegative(), max: z.number().nonnegative() })
  .refine((r) => r.min <= r.max, { message: 'min must not exceed max' });

/** Phase 1 start values in GDD units (s, E, E/s). The core converts them to ticks once. */
export const p1ContentSchema = z.object({
  movement: z.object({
    thrust: z.number().positive(),
    drag: z.number().nonnegative(),
    turnInertia: z.number().positive(),
    maxSpeed: z.number().positive(),
    turnRate: z.number().positive(),
  }),
  current: z.object({
    calm: range,
    medium: range,
    strong: range,
  }),
  map: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
    zoneColumns: z.number().int().min(1),
    zoneRows: z.number().int().min(1),
  }),
  food: z.object({
    count: z.number().int().nonnegative(),
    energy: z.number().nonnegative(),
    eatRadius: z.number().positive(),
  }),
  energy: z
    .object({
      max: z.number().positive(),
      start: z.number().nonnegative(),
      basalPerSecond: z.number().nonnegative(),
      thrustPerSecond: z.number().nonnegative(),
    })
    .refine((e) => e.start <= e.max, { message: 'start must not exceed max' }),
  offspring: z.object({
    energyThreshold: z.number().nonnegative(),
    cost: z.number().nonnegative(),
    offspringEnergy: z.number().nonnegative(),
  }),
  /** Grey departure condition until E2: complexity and a chosen body plan. */
  departure: z.object({
    minComplexity: z.number().int().nonnegative(),
    basePoints: z.object({ ascensionPath: z.number().int().nonnegative() }),
  }),
  startBody: z.array(
    z.object({
      partId: kebabIdSchema,
      level: z.number().int().min(1),
    }),
  ),
});
export type P1Content = z.infer<typeof p1ContentSchema>;
