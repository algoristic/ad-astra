import { z } from 'zod';
import { runtimeIdSchema, steerDirectionSchema, vec2Schema } from './common';

export const currentClassSchema = z.enum(['calm', 'medium', 'strong']);
export type CurrentClass = z.infer<typeof currentClassSchema>;

/** A map zone with its current. Speeds are in world units per tick. */
export const p1ZoneSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number().positive(),
  h: z.number().positive(),
  currentClass: currentClassSchema,
  currentSpeed: z.number().nonnegative(),
  direction: z.number(),
});
export type P1Zone = z.infer<typeof p1ZoneSchema>;

/** The player's cell. Velocities are per tick (world units, radians). */
export const p1CellSchema = z.object({
  id: runtimeIdSchema,
  position: vec2Schema,
  prevPosition: vec2Schema,
  velocity: vec2Schema,
  heading: z.number(),
  prevHeading: z.number(),
  angularVelocity: z.number(),
  energy: z.number().nonnegative(),
});
export type P1Cell = z.infer<typeof p1CellSchema>;

export const p1InputSchema = z.object({
  thrust: z.number().min(0).max(1),
  turn: z.number().min(-1).max(1),
  steerDirection: steerDirectionSchema.nullable(),
});

export const p1FoodSchema = z.object({
  id: runtimeIdSchema,
  position: vec2Schema,
});
export type P1Food = z.infer<typeof p1FoodSchema>;

export const p1StateSchema = z.object({
  map: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
    zones: z.array(p1ZoneSchema),
  }),
  cell: p1CellSchema,
  input: p1InputSchema,
  food: z.array(p1FoodSchema),
  generation: z.number().int().min(1),
});
export type P1State = z.infer<typeof p1StateSchema>;
