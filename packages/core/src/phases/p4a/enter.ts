import type { P4aState } from '../../schemas/p4a-state';
import type { P3P4aCarryover } from '../../transitions/p3-p4a';
import type { PhaseContext, PhaseEnterInput } from '../phase-module';
import type { P4aRules } from './rules';

/**
 * Start state of phase 4a (AD-8, AD-9): the home world, the home world of the antagonist of the
 * run world with its start fleet, material for both parties plus the carryover for the player.
 */
export function enterP4a(
  input: PhaseEnterInput<P4aRules, P3P4aCarryover>,
  ctx: PhaseContext,
): P4aState {
  const { rules, runWorld, carryover } = input;
  const home = { id: ctx.ids.next(), position: { ...rules.worlds.home }, owner: 'player' as const };
  const antagonistHome = {
    id: ctx.ids.next(),
    position: { ...rules.worlds.antagonistHome },
    owner: 'antagonist' as const,
  };
  const economy = (material: number) => ({ material, queue: 0, progressTicks: 0 });
  const fleets: P4aState['fleets'] = [];
  if (rules.antagonist.startShips > 0) {
    fleets.push({
      id: ctx.ids.next(),
      faction: 'antagonist',
      worldId: antagonistHome.id,
      ships: rules.antagonist.startShips,
      travel: null,
      invading: false,
    });
  }
  return {
    elapsedTicks: 0,
    antagonistId: runWorld.antagonist.id,
    worlds: [home, antagonistHome],
    homes: { player: home.id, antagonist: antagonistHome.id },
    economy: {
      player: economy(rules.startMaterial + carryover.material),
      antagonist: economy(rules.startMaterial),
    },
    fleets,
    combats: [],
    outcome: 'running',
  };
}
