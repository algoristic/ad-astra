import type { P4aFaction, P4aFleet, P4aState, P4aWorld } from '../../schemas/p4a-state';
import type { Species } from '../../schemas/species';
import { effectiveValue } from '../../species/modifier';
import { combatStrength } from './auto-combat';
import type { P4aRules } from './rules';
import { travelTicks } from './rules';

/** The world with `id`; an unknown id here is a programming error. */
export function worldOf(state: Readonly<P4aState>, id: number): Readonly<P4aWorld> {
  const world = state.worlds.find((candidate) => candidate.id === id);
  if (!world) throw new Error(`world ${id} is missing`);
  return world;
}

/** The standing fleet of `faction` at a world; there is at most one, arrivals merge into it. */
export function standingFleet<Fleet extends Readonly<P4aFleet>>(
  fleets: readonly Fleet[],
  faction: P4aFaction,
  worldId: number,
): Fleet | undefined {
  return fleets.find(
    (fleet) => fleet.faction === faction && fleet.worldId === worldId && fleet.travel === null,
  );
}

/** All ships of a party, standing and travelling. */
export function shipsOf(state: Readonly<P4aState>, faction: P4aFaction): number {
  return state.fleets
    .filter((fleet) => fleet.faction === faction)
    .reduce((sum, fleet) => sum + fleet.ships, 0);
}

/** Supply factor (M9): 1 within the supply range of the own home world, else the far factor. */
export function supplyFactor(
  state: Readonly<P4aState>,
  rules: P4aRules,
  faction: P4aFaction,
  worldId: number,
): number {
  const home = worldOf(state, state.homes[faction]).position;
  const at = worldOf(state, worldId).position;
  return travelTicks(rules, home, at) <= rules.supplyRangeTicks ? 1 : rules.supplyFactorFar;
}

/**
 * Effective combat power per ship (AD-10): the player's from the species modifiers, the
 * antagonist's without modifiers (grey).
 */
export function combatPowerOf(
  rules: P4aRules,
  faction: P4aFaction,
  species: Readonly<Species>,
): number {
  const modifiers = faction === 'player' ? species.modifiers : [];
  return effectiveValue(rules.ship.combatPower, modifiers, 'p4a.combatPower');
}

/** K of `ships` ships of `faction` fighting at a world (M9). */
export function strengthAt(
  state: Readonly<P4aState>,
  rules: P4aRules,
  species: Readonly<Species>,
  faction: P4aFaction,
  worldId: number,
  ships: number,
): number {
  return combatStrength(
    ships,
    combatPowerOf(rules, faction, species),
    supplyFactor(state, rules, faction, worldId),
  );
}

/** Fleets whose travel ends this tick arrive; an arrival merges into the standing own fleet. */
export function arriveFleets(state: P4aState): void {
  const arrived = new Set<number>();
  for (const fleet of state.fleets) {
    if (!fleet.travel || fleet.travel.arrivesAtTick > state.elapsedTicks) continue;
    const to = fleet.travel.to;
    const standing = standingFleet(state.fleets, fleet.faction, to);
    if (standing) {
      standing.ships += fleet.ships;
      arrived.add(fleet.id);
    } else {
      fleet.worldId = to;
      fleet.travel = null;
    }
  }
  if (arrived.size > 0) state.fleets = state.fleets.filter((fleet) => !arrived.has(fleet.id));
}
