import { z } from 'zod';
import { kebabIdSchema, steerDirectionSchema } from './common';
import { appearanceSchema, bodyPlanSchema } from './species';

export const p1SetThrustSchema = z.object({
  type: z.literal('p1.setThrust'),
  thrust: z.number().min(0).max(1),
});

export const p1SetTurnSchema = z.object({
  type: z.literal('p1.setTurn'),
  turn: z.number().min(-1).max(1),
});

/** Mouse steering direction as a world angle in radians (−π..π); `null` releases it. */
export const p1SetSteerDirectionSchema = z.object({
  type: z.literal('p1.setSteerDirection'),
  direction: steerDirectionSchema.nullable(),
});

export const p1SpawnOffspringSchema = z.object({
  type: z.literal('p1.spawnOffspring'),
});

export const editorSetBodyPlanSchema = z.object({
  type: z.literal('editor.setBodyPlan'),
  bodyPlan: bodyPlanSchema,
});

export const editorAddPartSchema = z.object({
  type: z.literal('editor.addPart'),
  partId: kebabIdSchema,
  appearance: appearanceSchema,
});

export const p1CommandSchema = z.discriminatedUnion('type', [
  p1SetThrustSchema,
  p1SetTurnSchema,
  p1SetSteerDirectionSchema,
  p1SpawnOffspringSchema,
]);
export type P1Command = z.infer<typeof p1CommandSchema>;

export const editorCommandSchema = z.discriminatedUnion('type', [
  editorSetBodyPlanSchema,
  editorAddPartSchema,
]);
export type EditorCommand = z.infer<typeof editorCommandSchema>;

export const commandSchema = z.discriminatedUnion('type', [
  ...p1CommandSchema.options,
  ...editorCommandSchema.options,
]);
export type Command = z.infer<typeof commandSchema>;

/** Every registered command type, used by dispatch and the naming convention test. */
export const COMMAND_TYPES = commandSchema.options.map((option) => option.shape.type.value);

/** Immediate answer of `dispatch`; rejections carry a text key, never display text. */
export const commandResultSchema = z.union([
  z.object({ ok: z.literal(true) }),
  z.object({
    ok: z.literal(false),
    reason: z.string(),
    params: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  }),
]);
export type CommandResult = z.infer<typeof commandResultSchema>;

export const commandLogEntrySchema = z.object({
  tick: z.number().int().nonnegative(),
  command: commandSchema,
});
