import type { P3Command } from '../../schemas/commands';
import type { P3State } from '../../schemas/p3-state';
import type { P3Rules } from './rules';

/**
 * The rival of the grey phase 3 (AD-3): pure, reads only the state. In the tick in which the phase
 * ticks reach the attack time, it sends its attackers against the home settlement; nothing it
 * would have to remember is stored, the timing follows from `elapsedTicks`.
 */
export function rivalAi(state: Readonly<P3State>, rules: P3Rules): P3Command[] {
  if (state.outcome !== 'running' || state.rival.takenOver) return [];
  if (state.elapsedTicks !== rules.attackAfterTicks) return [];
  const alive = state.rival.attackerIds.filter((id) => state.units.some((unit) => unit.id === id));
  if (alive.length === 0) return [];
  return [{ type: 'p3.moveUnits', unitIds: alive, target: { ...state.home.position } }];
}
