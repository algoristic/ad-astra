import type { PhaseContext } from '../phases/phase-module';
import type { IdAllocator } from '../run-world/run-world';
import { stream } from '../run-world/streams';
import type { RngStore } from '../run-world/streams';
import type { Species } from '../schemas/species';

export function idAllocator(counter: { nextId: number }): IdAllocator {
  return {
    next: () => {
      const id = counter.nextId;
      counter.nextId += 1;
      return id;
    },
  };
}

/** The context of the active phase, bound to the run state. */
export function phaseContext(state: {
  seed: number;
  nextId: number;
  rng: RngStore;
  species: Species;
}): PhaseContext {
  return {
    random: (key) => stream(state.rng, state.seed, key),
    ids: idAllocator(state),
    species: state.species,
  };
}
