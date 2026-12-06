import type { CommandResult } from '../schemas/commands';
import type { P1Content } from '../schemas/content/p1-content';
import type { PartsContent } from '../schemas/content/parts';
import type { DepartureChoices } from '../schemas/departure';
import type { BodyPlan, Communication, Species, Values } from '../schemas/species';
import { defaultAppearance } from './body';

/** A part of the start body, as in the content schema. */
export type StartPart = P1Content['startBody'][number];

/** The axes of the species model; each is locked at one departure (spine, *Achsen*). */
export type Axis = keyof Species['axes'];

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
    verbSet: null,
    chronicle: [],
  };
}

/** Chooses the body plan in the editor; it stays unlocked until the departure locks it. */
export function setBodyPlan(species: Species, bodyPlan: BodyPlan): CommandResult {
  if (species.axes.bodyPlan.locked) return { ok: false, reason: 'editor.bodyPlan.locked' };
  species.axes.bodyPlan.value = bodyPlan;
  return { ok: true };
}

/** Chooses the communication organ in phase 2; it stays unlocked until the departure 2→3. */
export function setCommunication(species: Species, communication: Communication): CommandResult {
  if (species.axes.communication.locked) return { ok: false, reason: 'p2.communication.locked' };
  species.axes.communication.value = communication;
  return { ok: true };
}

/** Locks an axis at a departure; locking an axis without a value is a programming error. */
export function lockAxis(species: Species, axis: Axis): void {
  const entry = species.axes[axis];
  if (entry.value === null) throw new Error(`axis ${axis} has no value to lock`);
  entry.locked = true;
}

/** Credits base points to the point systems, e.g. the distribution of a departure. */
export function addBasePoints(species: Species, choices: Readonly<DepartureChoices>): void {
  const { ascensionPath, values } = species.pointPools;
  ascensionPath.biology.basePoints += choices.ascensionPath.biology;
  ascensionPath.ingenuity.basePoints += choices.ascensionPath.ingenuity;
  if (choices.values) {
    values.military.basePoints += choices.values.military;
    values.economy.basePoints += choices.values.economy;
  }
}

/**
 * Focus of the values points (spine, *Achsen*): base plus inclination points per value; the larger
 * wins, a tie is `null` and needs the player's choice at the departure 3→4a.
 */
export function valuesFocus(species: Readonly<Species>): Values | null {
  const { military, economy } = species.pointPools.values;
  const militarySum = military.basePoints + military.inclinationPoints;
  const economySum = economy.basePoints + economy.inclinationPoints;
  if (militarySum === economySum) return null;
  return militarySum > economySum ? 'military' : 'economy';
}
