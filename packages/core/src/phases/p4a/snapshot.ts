import type { Vec2 } from '../../schemas/common';
import type { P4aFleet, P4aState } from '../../schemas/p4a-state';
import { SECONDS_PER_TICK } from '../../sim/ticks';
import { shipsOf, worldOf } from './fleets';
import type { P4aRules } from './rules';

/** Position of a fleet at a phase tick; travelling fleets move straight between the worlds. */
function fleetPosition(state: Readonly<P4aState>, fleet: Readonly<P4aFleet>, tick: number): Vec2 {
  const from = worldOf(state, fleet.worldId).position;
  if (!fleet.travel) return { x: from.x, y: from.y };
  const to = worldOf(state, fleet.travel.to).position;
  const { departedAtTick, arrivesAtTick } = fleet.travel;
  const share = Math.min(
    1,
    Math.max(0, (tick - departedAtTick) / Math.max(1, arrivesAtTick - departedAtTick)),
  );
  return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
}

/** What phase 4a shows; grey phase 4a sees everything. Fleets carry their interpolation points. */
export function viewP4a(state: P4aState, rules: P4aRules) {
  const economy = state.economy.player;
  return {
    worlds: state.worlds,
    homes: state.homes,
    fleets: state.fleets.map((fleet) => ({
      id: fleet.id,
      faction: fleet.faction,
      worldId: fleet.worldId,
      ships: fleet.ships,
      travel: fleet.travel,
      invading: fleet.invading,
      position: fleetPosition(state, fleet, state.elapsedTicks),
      prevPosition: fleetPosition(state, fleet, state.elapsedTicks - 1),
    })),
    material: economy.material,
    queue: economy.queue,
    buildProgress: economy.queue > 0 ? economy.progressTicks / rules.ship.buildTicks : 0,
    shipCost: rules.ship.cost,
    maxShips: rules.maxShips,
    playerShips: shipsOf(state, 'player'),
    antagonistShips: shipsOf(state, 'antagonist'),
    lastCombat: state.combats.at(-1) ?? null,
    outcome: state.outcome,
    elapsedSeconds: state.elapsedTicks * SECONDS_PER_TICK,
  };
}

export type P4aView = ReturnType<typeof viewP4a>;
