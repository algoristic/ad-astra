import { z } from 'zod';

/** Phase ids, identical everywhere: code, content, saves, commands, modifier targets. */
export const phaseIdSchema = z.enum(['p1', 'p2', 'p3', 'p4a']);
export type PhaseId = z.infer<typeof phaseIdSchema>;

/** Stable content id in kebab-case, e.g. `flagellum`, `mouth-filter`. */
export const kebabIdSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

/** Runtime id drawn from the counter in the run state, never random. */
export const runtimeIdSchema = z.number().int().nonnegative();

export const uint32Schema = z
  .number()
  .int()
  .min(0)
  .max(2 ** 32 - 1);

export const vec2Schema = z.object({
  x: z.number(),
  y: z.number(),
});
export type Vec2 = z.infer<typeof vec2Schema>;

export const hexColorSchema = z.string().regex(/^#[0-9a-f]{6}$/);

/** A world direction as an angle in radians, −π..π. */
export const steerDirectionSchema = z.number().min(-Math.PI).max(Math.PI);
