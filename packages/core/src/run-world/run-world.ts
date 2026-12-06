import type { RunWorldContent } from '../schemas/content/run-world-content';
import { rivalPersonalitySchema } from '../schemas/run-world';
import type { RunWorld } from '../schemas/run-world';
import { verbSetSchema } from '../schemas/species';
import { stream } from './streams';
import type { RngStore } from './streams';

/** Hands out sequential runtime ids from the counter in the state. */
export interface IdAllocator {
  next(): number;
}

/**
 * Creates the run world from the seed: rivals with personalities (count from content) and
 * exactly one antagonist in the neighbouring system with a placeholder verb set. Draws only from
 * the `run.world` stream; the antagonist draws after the rivals, so their personalities stay.
 */
export function createRunWorld(
  seed: number,
  content: Readonly<RunWorldContent>,
  rng: RngStore,
  ids: IdAllocator,
): RunWorld {
  const random = stream(rng, seed, 'run.world');
  const rivals = Array.from({ length: content.rivalCount }, () => ({
    id: ids.next(),
    personality: random.pick(rivalPersonalitySchema.options),
  }));
  const antagonist = { id: ids.next(), verbSet: random.pick(verbSetSchema.options) };
  return { seed, rivals, antagonist };
}
