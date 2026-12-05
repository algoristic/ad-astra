import { z } from 'zod';
import { kebabIdSchema } from '../common';

export const partContentSchema = z.object({
  id: kebabIdSchema,
  partType: kebabIdSchema,
  maxLevel: z.number().int().min(1),
});
export type PartContent = z.infer<typeof partContentSchema>;

export const partsContentSchema = z
  .array(partContentSchema)
  .refine((parts) => new Set(parts.map((part) => part.id)).size === parts.length, {
    message: 'part ids must be unique',
  });
export type PartsContent = z.infer<typeof partsContentSchema>;
