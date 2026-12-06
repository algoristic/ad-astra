import type { Faction, P3State } from '../../schemas/p3-state';
import { distanceSquared } from '../../sim/math';
import type { Vec2 } from '../../schemas/common';
import type { P3Rules } from './rules';

/** Whether `holder` alone holds the settlement: ≥ 1 own unit and no enemy within the radius. */
function holds(state: P3State, rules: P3Rules, at: Readonly<Vec2>, holder: Faction): boolean {
  let own = 0;
  for (const unit of state.units) {
    if (distanceSquared(unit.position, at) > rules.takeoverRadiusSquared) continue;
    if (unit.faction !== holder) return false;
    own += 1;
  }
  return own > 0;
}

/**
 * Takeover by holding (R7): the player conquers the rival's settlement, the rival takes the home
 * settlement with the same rule, which loses the phase.
 */
export function holdSettlements(state: P3State, rules: P3Rules): void {
  const { rival, home } = state;
  if (!rival.takenOver) {
    rival.holdTicks = holds(state, rules, rival.position, 'player') ? rival.holdTicks + 1 : 0;
    if (rival.holdTicks >= rules.holdTicks) rival.takenOver = true;
  }
  home.holdTicks = holds(state, rules, home.position, 'rival') ? home.holdTicks + 1 : 0;
  if (home.holdTicks >= rules.holdTicks) state.outcome = 'lost';
}
