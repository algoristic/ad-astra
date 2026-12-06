import type { P2State } from '../../schemas/p2-state';
import { cloneJson } from '../../sim/clone';
import { addBasePoints, lockAxis } from '../../species/species';
import type { P2P3Carryover } from '../../transitions/p2-p3';
import type { PhaseExitInput, PhaseExitOutput } from '../phase-module';
import { groupSize } from './movement';
import type { P2Rules } from './rules';

/**
 * Departure 2→3 (AD-8), pure: locks the communication, credits the distributed base points, and
 * hands over the group as gatherers (grey; the GDD calculation comes with E3).
 */
export function exitP2(input: PhaseExitInput<P2State, P2Rules>): PhaseExitOutput<P2P3Carryover> {
  const species = cloneJson(input.species);
  const runWorld = cloneJson(input.runWorld);
  lockAxis(species, 'communication');
  addBasePoints(species, input.choices);
  return { species, runWorld, carryover: { gatherers: groupSize(input.state) } };
}
