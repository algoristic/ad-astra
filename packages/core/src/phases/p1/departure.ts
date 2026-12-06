import type { DepartureStatus } from '../../schemas/departure';
import type { Species } from '../../schemas/species';
import { complexity } from '../../species/body';
import type { P1Rules } from './rules';

/** Grey departure condition of phase 1: enough complexity and a chosen body plan (R2). */
export function departureP1(species: Readonly<Species>, rules: P1Rules): DepartureStatus {
  const current = complexity(species);
  const required = rules.departure.minComplexity;
  if (current < required) {
    return { ready: false, reason: 'p1.departure.complexity', params: { required, current } };
  }
  if (species.axes.bodyPlan.value === null)
    return { ready: false, reason: 'p1.departure.bodyPlan' };
  return {
    ready: true,
    basePoints: { ascensionPath: rules.departure.basePoints.ascensionPath, values: 0 },
  };
}
