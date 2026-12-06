import { z } from 'zod';
import { kebabIdSchema, runtimeIdSchema, steerDirectionSchema, vec2Schema } from './common';
import { departureChoicesSchema } from './departure';
import { appearanceSchema, bodyPlanSchema, communicationSchema } from './species';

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

export const p2SetThrustSchema = z.object({
  type: z.literal('p2.setThrust'),
  thrust: z.number().min(0).max(1),
});

export const p2SetTurnSchema = z.object({
  type: z.literal('p2.setTurn'),
  turn: z.number().min(-1).max(1),
});

export const p2SetSteerDirectionSchema = z.object({
  type: z.literal('p2.setSteerDirection'),
  direction: steerDirectionSchema.nullable(),
});

/** Chooses the communication organ; it stays unlocked until the departure 2→3 locks it. */
export const p2SetCommunicationSchema = z.object({
  type: z.literal('p2.setCommunication'),
  communication: communicationSchema,
});

/** Moves own units to a world point in tiles. */
export const p3MoveUnitsSchema = z.object({
  type: z.literal('p3.moveUnits'),
  unitIds: z.array(runtimeIdSchema).min(1),
  target: vec2Schema,
});

/** Age-up with the distribution of its values points. */
export const p3AgeUpSchema = z.object({
  type: z.literal('p3.ageUp'),
  values: z.object({ military: z.number().int(), economy: z.number().int() }),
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

/** Departure to the next phase with the player's departure choices (AD-8). */
export const runDepartSchema = z.object({
  type: z.literal('run.depart'),
  choices: departureChoicesSchema,
});

export const p1CommandSchema = z.discriminatedUnion('type', [
  p1SetThrustSchema,
  p1SetTurnSchema,
  p1SetSteerDirectionSchema,
  p1SpawnOffspringSchema,
]);
export type P1Command = z.infer<typeof p1CommandSchema>;

export const p2CommandSchema = z.discriminatedUnion('type', [
  p2SetThrustSchema,
  p2SetTurnSchema,
  p2SetSteerDirectionSchema,
  p2SetCommunicationSchema,
]);
export type P2Command = z.infer<typeof p2CommandSchema>;

export const p3CommandSchema = z.discriminatedUnion('type', [p3MoveUnitsSchema, p3AgeUpSchema]);
export type P3Command = z.infer<typeof p3CommandSchema>;

export const editorCommandSchema = z.discriminatedUnion('type', [
  editorSetBodyPlanSchema,
  editorAddPartSchema,
]);
export type EditorCommand = z.infer<typeof editorCommandSchema>;

export const runCommandSchema = z.discriminatedUnion('type', [runDepartSchema]);
export type RunCommand = z.infer<typeof runCommandSchema>;

export const commandSchema = z.discriminatedUnion('type', [
  ...p1CommandSchema.options,
  ...p2CommandSchema.options,
  ...p3CommandSchema.options,
  ...editorCommandSchema.options,
  ...runCommandSchema.options,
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

/**
 * Who sent a command: the player (also the MCP agent) or the rival AI (AD-3). The command itself
 * carries no faction, so nobody can order the units of another party.
 */
export const issuerSchema = z.enum(['player', 'rival']);
export type Issuer = z.infer<typeof issuerSchema>;

export const commandLogEntrySchema = z.object({
  tick: z.number().int().nonnegative(),
  issuer: issuerSchema,
  command: commandSchema,
});
export type CommandLogEntry = z.infer<typeof commandLogEntrySchema>;
