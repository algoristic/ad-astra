import type { P4aFaction, P4aFleet, P4aState } from '../../schemas/p4a-state';
import type { PhaseContext } from '../phase-module';
import { autoCombat } from './auto-combat';
import { strengthAt, worldOf } from './fleets';
import type { P4aRules } from './rules';

const OTHER: Readonly<Record<P4aFaction, P4aFaction>> = {
  player: 'antagonist',
  antagonist: 'player',
};

/** Takes `losses` ships from the fleets in order; empty fleets disappear. */
function takeLosses(state: P4aState, fleets: readonly P4aFleet[], losses: number): void {
  let left = losses;
  for (const fleet of fleets) {
    const lost = Math.min(fleet.ships, left);
    fleet.ships -= lost;
    left -= lost;
  }
  state.fleets = state.fleets.filter((fleet) => fleet.ships > 0);
}

/**
 * Decides every ordered invasion in this tick, in fleet order, by auto-combat against all foreign
 * ships standing at the world. The random factors come from the `p4a.combat` stream. The winner
 * of an invasion owns the world; taking a home world ends the phase with a win or a loss.
 */
export function resolveInvasions(state: P4aState, rules: P4aRules, ctx: PhaseContext): void {
  const invaders = state.fleets.filter((fleet) => fleet.invading && fleet.travel === null);
  for (const attacker of invaders) {
    if (state.outcome !== 'running' || !state.fleets.includes(attacker)) continue;
    attacker.invading = false;
    const world = state.worlds.find((candidate) => candidate.id === attacker.worldId);
    if (!world || world.owner === attacker.faction) continue;
    const defenders = state.fleets.filter(
      (fleet) =>
        fleet.faction !== attacker.faction && fleet.worldId === world.id && fleet.travel === null,
    );
    const defenderShips = defenders.reduce((sum, fleet) => sum + fleet.ships, 0);
    const defenderFaction = OTHER[attacker.faction];
    const species = ctx.species;
    const attackerSide = {
      ships: attacker.ships,
      strength: strengthAt(state, rules, species, attacker.faction, world.id, attacker.ships),
    };
    const defenderSide = {
      ships: defenderShips,
      strength: strengthAt(state, rules, species, defenderFaction, world.id, defenderShips),
    };
    let factors = { attacker: 1, defender: 1 };
    if (defenderShips > 0) {
      const random = ctx.random('p4a.combat');
      const { min, max } = rules.randomFactor;
      factors = { attacker: random.range(min, max), defender: random.range(min, max) };
    }
    const result = autoCombat(attackerSide, defenderSide, factors, rules.lossShare);
    const winner = result.winner === 'attacker' ? attacker.faction : defenderFaction;
    state.combats.push({
      tick: state.elapsedTicks,
      worldId: world.id,
      attacker: attacker.faction,
      winner,
      attackerShips: attacker.ships,
      defenderShips,
      attackerLosses: result.attackerLosses,
      defenderLosses: result.defenderLosses,
    });
    takeLosses(state, [attacker], result.attackerLosses);
    takeLosses(state, defenders, result.defenderLosses);
    if (result.winner !== 'attacker') continue;
    world.owner = attacker.faction;
    if (world.id === state.homes.antagonist) state.outcome = 'won';
    else if (world.id === state.homes.player) state.outcome = 'lost';
  }
}

/** The foreign party of a world for `faction`, for the AI and the commands. */
export function isForeignWorld(state: Readonly<P4aState>, faction: P4aFaction, worldId: number) {
  return worldOf(state, worldId).owner !== faction;
}
