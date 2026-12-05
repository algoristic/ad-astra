import type { P1View } from '../phases/p1';
import type { Species } from '../schemas/species';
import type { DeepReadonly } from './deep-readonly';
import type { Run } from './run';

/**
 * Read-only view of the run for render and UI (AD-7), valid until the next tick. It is a view,
 * not a copy: nobody keeps references beyond the tick. Vision per faction follows in E2 (AD-14).
 */
export type Snapshot = DeepReadonly<{
  tick: number;
  phaseId: 'p1';
  species: Species;
  p1: P1View;
}>;

export function snapshot(run: Run): Snapshot {
  const { state, phase } = run;
  return {
    tick: state.tick,
    phaseId: state.phase.id,
    species: state.species,
    p1: phase.module.view(state.phase.state, phase.rules),
  };
}
