import { z } from 'zod';

/** Grey phase 2 start values in GDD units (E, E/s, rad/s). The core converts them to ticks once. */
export const p2ContentSchema = z.object({
  map: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }),
  movement: z.object({
    speed: z.number().positive(),
    turnRate: z.number().positive(),
  }),
  wildlife: z.object({
    count: z.number().int().nonnegative(),
  }),
  group: z
    .object({
      joinRadius: z.number().positive(),
      followDistance: z.number().positive(),
    })
    .refine((g) => g.followDistance <= g.joinRadius, {
      message: 'followDistance must not exceed joinRadius',
    }),
  /** Grey departure condition until E3: group size and a chosen communication organ. */
  departure: z.object({
    minGroupSize: z.number().int().min(1),
    basePoints: z.object({
      ascensionPath: z.number().int().nonnegative(),
      values: z.number().int().nonnegative(),
    }),
  }),
});
export type P2Content = z.infer<typeof p2ContentSchema>;
