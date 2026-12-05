import type { CommandResult } from '../schemas/commands';
import type { P1Content } from '../schemas/content/p1-content';
import type { PartsContent } from '../schemas/content/parts';
import type { BodyPlan, Species } from '../schemas/species';
import { defaultAppearance } from './body';

/** A part of the start body, as in the content schema. */
export type StartPart = P1Content['startBody'][number];

const points = () => ({ basePoints: 0, inclinationPoints: 0 });

/** Creates a new species from a start body; all axes open, all points zero. */
export function createSpecies(
  startBody: readonly StartPart[],
  parts: Readonly<PartsContent>,
): Species {
  return {
    body: {
      parts: startBody.map(({ partId, level }) => {
        const content = parts.find((part) => part.id === partId);
        if (!content) throw new Error(`unknown start part ${partId}`);
        if (level > content.maxLevel) throw new Error(`start part ${partId} exceeds maxLevel`);
        return {
          partId,
          partType: content.partType,
          level,
          appearance: defaultAppearance(content.partType),
        };
      }),
    },
    axes: {
      bodyPlan: { value: null, locked: false },
      communication: { value: null, locked: false },
      values: { value: null, locked: false },
    },
    pointPools: {
      values: { military: points(), economy: points() },
      ascensionPath: { biology: points(), ingenuity: points() },
    },
    modifiers: [],
  };
}

/** Chooses the body plan in the editor; it stays unlocked until the departure locks it. */
export function setBodyPlan(species: Species, bodyPlan: BodyPlan): CommandResult {
  if (species.axes.bodyPlan.locked) return { ok: false, reason: 'editor.bodyPlan.locked' };
  species.axes.bodyPlan.value = bodyPlan;
  return { ok: true };
}
