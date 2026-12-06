import type { DepartureStatus } from '../../schemas/departure';
import type { P3State } from '../../schemas/p3-state';
import type { Species } from '../../schemas/species';
import { valuesFocus } from '../../species/species';
import type { P3Rules } from './rules';

/**
 * Grey departure condition 3→4a: the rival taken over and the last age of the content reached.
 * When military and economy are tied it reports `valuesTie`, so the dialog asks for the choice.
 */
export function departureP3(
  state: Readonly<P3State>,
  species: Readonly<Species>,
  rules: P3Rules,
): DepartureStatus {
  if (state.outcome === 'lost') return { ready: false, reason: 'p3.lost' };
  if (!state.rival.takenOver) return { ready: false, reason: 'p3.departure.takeover' };
  const lastAge = rules.ages.at(-1);
  if (state.age !== lastAge) {
    return { ready: false, reason: 'p3.departure.age', params: { age: lastAge ?? state.age } };
  }
  return {
    ready: true,
    basePoints: { ...rules.departure.basePoints },
    valuesTie: valuesFocus(species) === null,
  };
}
