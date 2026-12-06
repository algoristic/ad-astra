import type { P4aFaction, P4aState } from '../../schemas/p4a-state';
import type { PhaseContext } from '../phase-module';
import { standingFleet } from './fleets';
import type { P4aRules } from './rules';

const FACTIONS: readonly P4aFaction[] = ['player', 'antagonist'];

/**
 * Income and the build queue of each party: material grows per tick; the ship in work is done
 * after the build time and joins the fleet at the home world, then the next one starts.
 */
export function runEconomy(state: P4aState, rules: P4aRules, ctx: PhaseContext): void {
  for (const faction of FACTIONS) {
    const economy = state.economy[faction];
    economy.material += rules.materialPerTick;
    if (economy.queue === 0) continue;
    economy.progressTicks += 1;
    if (economy.progressTicks < rules.ship.buildTicks) continue;
    economy.progressTicks = 0;
    economy.queue -= 1;
    const home = state.homes[faction];
    const fleet = standingFleet(state.fleets, faction, home);
    if (fleet) fleet.ships += 1;
    else {
      state.fleets.push({
        id: ctx.ids.next(),
        faction,
        worldId: home,
        ships: 1,
        travel: null,
        invading: false,
      });
    }
  }
}
