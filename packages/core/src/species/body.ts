import type { CommandResult } from '../schemas/commands';
import type { PartsContent } from '../schemas/content/parts';
import type { Appearance, Part, Species } from '../schemas/species';

/** Neutral grey appearance for a part type; appearance never affects a rule value (AD-12). */
export function defaultAppearance(partType: string): Appearance {
  return { shape: partType, size: 1, color: '#9e9e9e', instances: [{ x: 0, y: 0, angle: 0 }] };
}

/** Complexity of a body: the sum of all part levels. */
export function complexity(species: Readonly<Species>): number {
  return species.body.parts.reduce((sum, part) => sum + part.level, 0);
}

function cloneAppearance(appearance: Readonly<Appearance>): Appearance {
  return {
    shape: appearance.shape,
    size: appearance.size,
    color: appearance.color,
    instances: appearance.instances.map((instance) => ({ ...instance })),
  };
}

/**
 * Adds a part through the editor. The same part again raises its level and replaces its
 * appearance; another part of the same type replaces it (one part per type, e.g. one mouth).
 * Checks everything before it changes anything.
 */
export function addPart(
  species: Species,
  parts: Readonly<PartsContent>,
  partId: string,
  appearance: Readonly<Appearance>,
): CommandResult {
  const content = parts.find((part) => part.id === partId);
  if (!content) return { ok: false, reason: 'editor.part.unknown', params: { partId } };

  const sameId = species.body.parts.find((part) => part.partId === partId);
  if (sameId) {
    if (sameId.level >= content.maxLevel) {
      return {
        ok: false,
        reason: 'editor.part.maxLevel',
        params: { partId, maxLevel: content.maxLevel },
      };
    }
    sameId.level += 1;
    sameId.appearance = cloneAppearance(appearance);
    return { ok: true };
  }

  const part: Part = {
    partId,
    partType: content.partType,
    level: 1,
    appearance: cloneAppearance(appearance),
  };
  const sameTypeIndex = species.body.parts.findIndex((p) => p.partType === content.partType);
  if (sameTypeIndex >= 0) species.body.parts[sameTypeIndex] = part;
  else species.body.parts.push(part);
  return { ok: true };
}
