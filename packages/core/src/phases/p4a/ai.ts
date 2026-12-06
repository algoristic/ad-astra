import type { P4aCommand } from '../../schemas/commands';
import type { P4aState } from '../../schemas/p4a-state';
import type { Species } from '../../schemas/species';
import { shipsOf, standingFleet, strengthAt } from './fleets';
import type { P4aRules } from './rules';

/**
 * The antagonist of the grey phase 4a (AD-3): pure, reads only the state, acts only through
 * commands. It builds while the material suffices; it sends every ship beyond its defenders
 * against the player's home world once they are at least `attackMinShips` and their K is at least
 * `attackRatio` × K of the player's home fleet; a fleet that arrived at a player world invades.
 */
export function antagonistAi(
  state: Readonly<P4aState>,
  rules: P4aRules,
  species: Readonly<Species>,
): P4aCommand[] {
  if (state.outcome !== 'running') return [];
  const commands: P4aCommand[] = [];
  const economy = state.economy.antagonist;
  const ships = shipsOf(state, 'antagonist') + economy.queue;
  if (economy.material >= rules.ship.cost && ships < rules.maxShips) {
    commands.push({ type: 'p4a.buildShip' });
  }

  const target = state.homes.player;
  const home = standingFleet(state.fleets, 'antagonist', state.homes.antagonist);
  const extra = (home?.ships ?? 0) - rules.antagonist.defenders;
  if (home && extra >= rules.antagonist.attackMinShips) {
    const attack = strengthAt(state, rules, species, 'antagonist', target, extra);
    const guard = standingFleet(state.fleets, 'player', target)?.ships ?? 0;
    const defence = strengthAt(state, rules, species, 'player', target, guard);
    if (attack >= rules.antagonist.attackRatio * defence) {
      commands.push({ type: 'p4a.moveFleet', fleetId: home.id, worldId: target, ships: extra });
    }
  }

  for (const fleet of state.fleets) {
    if (fleet.faction !== 'antagonist' || fleet.travel || fleet.invading) continue;
    const world = state.worlds.find((candidate) => candidate.id === fleet.worldId);
    if (world?.owner === 'player') commands.push({ type: 'p4a.invade', fleetId: fleet.id });
  }
  return commands;
}
