import type { DepartureStatus } from '../../schemas/departure';
import type { P2State } from '../../schemas/p2-state';
import type { Species } from '../../schemas/species';
import { groupSize } from './movement';
import type { P2Rules } from './rules';

/** Grey departure condition of phase 2: a large enough group and a chosen communication organ. */
export function departureP2(
  state: Readonly<P2State>,
  species: Readonly<Species>,
  rules: P2Rules,
): DepartureStatus {
  const current = groupSize(state);
  const required = rules.departure.minGroupSize;
  if (current < required) {
    return { ready: false, reason: 'p2.departure.groupSize', params: { required, current } };
  }
  if (species.axes.communication.value === null) {
    return { ready: false, reason: 'p2.departure.communication' };
  }
  return { ready: true, basePoints: { ...rules.departure.basePoints } };
}
