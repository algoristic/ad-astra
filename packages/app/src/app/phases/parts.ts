import { partsContentSchema } from '@ad-astra/core';
import partsJson from '@ad-astra/content/p1/parts.json';

/** Checked part content; loaded lazily through `loadParts` or with the phase 1 bundle. */
export const parts = partsContentSchema.parse(partsJson);
