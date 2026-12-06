import type { P1View } from '../phases/p1';
import type { P2View } from '../phases/p2';
import type { P3View } from '../phases/p3';
import type { P4aView } from '../phases/p4a';
import type { DepartureStatus } from '../schemas/departure';
import type { Species } from '../schemas/species';
import { activePhase, stateOf } from './active-phase';
import type { DeepReadonly } from './deep-readonly';
import type { Run } from './run';

interface SnapshotBase {
  tick: number;
  species: Species;
  /** "Departure possible?" of the active phase; the app shows the hint while it is ready. */
  departure: DepartureStatus;
}

/**
 * Read-only view of the run for render and UI (AD-7), valid until the next tick. It is a view,
 * not a copy: nobody keeps references beyond the tick. `phaseId` tells which phase view it holds.
 * Vision per faction follows in E2 (AD-14).
 */
export type Snapshot = DeepReadonly<
  | (SnapshotBase & { phaseId: 'p1'; p1: P1View })
  | (SnapshotBase & { phaseId: 'p2'; p2: P2View })
  | (SnapshotBase & { phaseId: 'p3'; p3: P3View })
  | (SnapshotBase & { phaseId: 'p4a'; p4a: P4aView })
>;

export function snapshot(run: Run): Snapshot {
  const { state, phase } = run;
  const base = {
    tick: state.tick,
    species: state.species,
    departure: activePhase(run).departure(state.species),
  };
  switch (phase.id) {
    case 'p1':
      return { ...base, phaseId: 'p1', p1: phase.module.view(stateOf(state, 'p1'), phase.rules) };
    case 'p2':
      return { ...base, phaseId: 'p2', p2: phase.module.view(stateOf(state, 'p2'), phase.rules) };
    case 'p3':
      return { ...base, phaseId: 'p3', p3: phase.module.view(stateOf(state, 'p3'), phase.rules) };
    case 'p4a':
      return {
        ...base,
        phaseId: 'p4a',
        p4a: phase.module.view(stateOf(state, 'p4a'), phase.rules),
      };
  }
}
