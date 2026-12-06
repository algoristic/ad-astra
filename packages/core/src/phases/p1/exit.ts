import type { P1State } from '../../schemas/p1-state';
import { cloneJson } from '../../sim/clone';
import { addBasePoints, lockAxis } from '../../species/species';
import type { P1P2Carryover } from '../../transitions/p1-p2';
import type { PhaseExitInput, PhaseExitOutput } from '../phase-module';
import type { P1Rules } from './rules';

/**
 * Departure 1→2 (AD-8), pure: locks the body plan, credits the distributed base points, and hands
 * over the grey carryover (the GDD calculation comes with E2). The inputs stay unchanged.
 */
export function exitP1(input: PhaseExitInput<P1State, P1Rules>): PhaseExitOutput<P1P2Carryover> {
  const species = cloneJson(input.species);
  const runWorld = cloneJson(input.runWorld);
  lockAxis(species, 'bodyPlan');
  addBasePoints(species, input.choices);
  return { species, runWorld, carryover: { bonusPartLevels: 0 } };
}
