import { z } from 'zod';
import { hexColorSchema, kebabIdSchema } from './common';

/** Stable target key `<phaseId|species>.<value>` in glossary English (AD-10). */
export const modifierTargetSchema = z.string().regex(/^(p1|p2|p3|p4a|species)\.[a-z][A-Za-z]*$/);

export const modifierSourceKindSchema = z.enum([
  'part',
  'bodyPlan',
  'communication',
  'values',
  'ascensionPath',
  'verbSet',
  'worldMovesOn',
]);

/** A named effect source. Modifiers with source kind `worldMovesOn` only show in the chronicle. */
export const modifierSourceSchema = z.object({
  kind: modifierSourceKindSchema,
  id: kebabIdSchema,
});

/** Every effect is a modifier with a source (AD-10). `pct` is a delta: 0.15 = +15 %. */
export const modifierSchema = z.object({
  target: modifierTargetSchema,
  kind: z.enum(['add', 'pct']),
  value: z.number(),
  source: modifierSourceSchema,
});
export type Modifier = z.infer<typeof modifierSchema>;

/** Position and copies of a part; the rules never read the appearance (AD-12). */
export const partInstanceSchema = z.object({
  x: z.number(),
  y: z.number(),
  angle: z.number(),
});

export const appearanceSchema = z.object({
  shape: kebabIdSchema,
  size: z.number().positive(),
  color: hexColorSchema,
  instances: z.array(partInstanceSchema).min(1),
});
export type Appearance = z.infer<typeof appearanceSchema>;

export const partSchema = z.object({
  partId: kebabIdSchema,
  partType: kebabIdSchema,
  level: z.number().int().min(1),
  appearance: appearanceSchema,
});
export type Part = z.infer<typeof partSchema>;

export const bodyPlanSchema = z.enum(['segmented', 'vertebrate']);
export type BodyPlan = z.infer<typeof bodyPlanSchema>;
export const communicationSchema = z.enum(['acoustic', 'telepathic']);
export type Communication = z.infer<typeof communicationSchema>;
export const valuesSchema = z.enum(['military', 'economy']);
export type Values = z.infer<typeof valuesSchema>;

const axis = <T extends z.ZodType>(value: T) =>
  z.object({
    value: value.nullable(),
    locked: z.boolean(),
  });

export const pointsSchema = z.object({
  basePoints: z.number().int().nonnegative(),
  inclinationPoints: z.number().int().nonnegative(),
});

export const speciesSchema = z.object({
  body: z.object({
    parts: z.array(partSchema),
  }),
  axes: z.object({
    bodyPlan: axis(bodyPlanSchema),
    communication: axis(communicationSchema),
    values: axis(valuesSchema),
  }),
  pointPools: z.object({
    values: z.object({ military: pointsSchema, economy: pointsSchema }),
    ascensionPath: z.object({ biology: pointsSchema, ingenuity: pointsSchema }),
  }),
  modifiers: z.array(modifierSchema),
});
export type Species = z.infer<typeof speciesSchema>;
