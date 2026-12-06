import { z } from 'zod';
import { vec2Schema } from '../common';
import { ageSchema } from '../p3-state';

/** Grey phase 3 start values in GDD units (tiles, s, tiles/s). The core converts them to ticks. */
export const p3ContentSchema = z
  .object({
    map: z.object({
      width: z.number().int().min(1),
      height: z.number().int().min(1),
    }),
    warrior: z.object({
      speed: z.number().positive(),
      hitPoints: z.number().positive(),
      damagePerSecond: z.number().nonnegative(),
      range: z.number().positive(),
      /** Standing units walk towards the nearest enemy within this many tiles. */
      engageRange: z.number().positive(),
    }),
    settlements: z.object({
      home: vec2Schema,
      rival: vec2Schema,
      /** Units start within this many tiles of their settlement. */
      spawnRadius: z.number().nonnegative(),
    }),
    player: z.object({
      warriors: z.number().int().nonnegative(),
    }),
    rival: z.object({
      defenders: z.number().int().nonnegative(),
      attackers: z.number().int().nonnegative(),
      attackAfterSeconds: z.number().nonnegative(),
    }),
    takeover: z.object({
      radius: z.number().positive(),
      holdSeconds: z.number().positive(),
    }),
    ageUp: z.object({
      /** Values points the player distributes with each age-up. */
      points: z.number().int().nonnegative(),
      /** Ages in order; the phase starts in the first. */
      ages: z.array(ageSchema).min(1),
    }),
    /**
     * Grey departure condition 3→4a until E4: the rival taken over and the last age of `ages`
     * reached; the base points the departure credits.
     */
    departure: z.object({
      basePoints: z.object({
        ascensionPath: z.number().int().nonnegative(),
        values: z.number().int().nonnegative(),
      }),
    }),
  })
  .refine((c) => c.warrior.range <= c.warrior.engageRange, {
    message: 'range must not exceed engageRange',
  });
export type P3Content = z.infer<typeof p3ContentSchema>;
