import type { PartsContent } from '@ad-astra/core';

/**
 * The part content of the species, loaded as its own small chunk. Continuing in phase 2 to 4a
 * needs it without loading the phase 1 bundle (OKR-5).
 */
export async function loadParts(): Promise<PartsContent> {
  return (await import('./parts')).parts;
}
