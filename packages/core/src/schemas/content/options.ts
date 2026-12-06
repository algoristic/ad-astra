import { z } from 'zod';
import { phaseIdSchema } from '../common';

/** Text key of an unlock, e.g. `options.bodyPlan.segmented.armour`; the app holds the texts. */
export const textKeySchema = z.string().regex(/^[a-z][A-Za-z0-9]*(?:\.[a-z0-9][A-Za-z0-9-]*)+$/);

const option = z.object({ unlocks: z.array(textKeySchema) });

/**
 * Axis and path options with their unlocks, and what each phase newly brings (AD-11, contract
 * index). The departure dialog shows them; the rules of the unlocks come with E2–E5.
 */
export const optionsContentSchema = z.object({
  axes: z.object({
    bodyPlan: z.object({ segmented: option, vertebrate: option }),
    communication: z.object({ acoustic: option, telepathic: option }),
    values: z.object({ military: option, economy: option }),
  }),
  ascensionPath: z.object({ biology: option, ingenuity: option }),
  phases: z.partialRecord(phaseIdSchema, option),
});
export type OptionsContent = z.infer<typeof optionsContentSchema>;
