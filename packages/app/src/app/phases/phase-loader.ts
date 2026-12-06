import type { PhaseId } from '@ad-astra/core';
import type { PhaseBundle } from './phase-bundle';

/** Phases the MVP can load: all four. */
export type LoadablePhase = PhaseId;

/** The phase a departure leads to; phase 4a ends the MVP. */
export const NEXT_PHASE: Readonly<Record<LoadablePhase, LoadablePhase | null>> = {
  p1: 'p2',
  p2: 'p3',
  p3: 'p4a',
  p4a: null,
};

/** Loads the bundle of a phase as its own chunk; each phase loads only when needed (OKR-3). */
export async function loadPhase(id: LoadablePhase): Promise<PhaseBundle> {
  switch (id) {
    case 'p1':
      return (await import('./p1/p1-phase')).p1Phase;
    case 'p2':
      return (await import('./p2/p2-phase')).p2Phase;
    case 'p3':
      return (await import('./p3/p3-phase')).p3Phase;
    case 'p4a':
      return (await import('./p4a/p4a-phase')).p4aPhase;
  }
}
