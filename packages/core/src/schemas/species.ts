import { z } from 'zod';
import { hexColorSchema, kebabIdSchema, phaseIdSchema } from './common';
import { textKeySchema } from './content/options';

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

/** Verb-Set of a species in phase 4a (M9): base, swarm, traders. */
export const verbSetSchema = z.enum(['base', 'swarm', 'traders']);
export type VerbSet = z.infer<typeof verbSetSchema>;

/** Chronicle categories of GDD *Win/Loss Conditions* (contract index, *Chronik-Eintrag*). */
export const chronicleCategorySchema = z.enum([
  'body',
  'axis',
  'inclinations',
  'values',
  'ascensionPath',
  'verbSetFactors',
  'worldMovesOn',
]);
export type ChronicleCategory = z.infer<typeof chronicleCategorySchema>;

/** Where a chronicle entry comes from: a modifier source kind, a departure or a phase. */
export const chronicleSourceSchema = z.object({
  kind: z.union([modifierSourceKindSchema, z.enum(['departure', 'phase'])]),
  id: kebabIdSchema,
});

/**
 * A chronicle entry (AD-8, AD-10): a text key with parameters and its source, never display text.
 * The app turns it into text; E6 shows the full chronicle.
 */
export const chronicleEntrySchema = z.object({
  phase: phaseIdSchema,
  category: chronicleCategorySchema,
  key: textKeySchema,
  params: z.record(z.string(), z.union([z.string(), z.number()])),
  source: chronicleSourceSchema,
});
export type ChronicleEntry = z.infer<typeof chronicleEntrySchema>;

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
  /** Assigned at the departure 3→4a (M9); `null` before. */
  verbSet: verbSetSchema.nullable(),
  chronicle: z.array(chronicleEntrySchema),
});
export type Species = z.infer<typeof speciesSchema>;
