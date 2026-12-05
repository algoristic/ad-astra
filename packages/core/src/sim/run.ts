import type { P1Module, P1Rules } from '../phases/p1';
import type { PhaseContext } from '../phases/phase-module';
import { createRunWorld } from '../run-world/run-world';
import type { IdAllocator } from '../run-world/run-world';
import { stream } from '../run-world/streams';
import type { RngStore } from '../run-world/streams';
import { uint32Schema } from '../schemas/common';
import type { P1Content } from '../schemas/content/p1-content';
import type { PartsContent } from '../schemas/content/parts';
import type { RunWorldContent } from '../schemas/content/run-world-content';
import type { RunState } from '../schemas/run-state';
import { createSpecies } from '../species/species';
import type { StartPart } from '../species/species';

/** The phase that runs now with its rules; Story 1.2 widens this to a union. */
export interface ActivePhase {
  readonly module: P1Module;
  readonly rules: P1Rules;
}

/**
 * A running game: the JSON-only state plus the content it was entered with. `tick` and `dispatch`
 * change `state` in place; only the core changes it.
 */
export interface Run {
  readonly state: RunState;
  readonly parts: Readonly<PartsContent>;
  readonly phase: ActivePhase;
}

export interface CreateRunOptions {
  readonly seed: number;
  readonly runWorld: Readonly<RunWorldContent>;
  readonly parts: Readonly<PartsContent>;
  readonly startBody: readonly StartPart[];
  readonly phase: { readonly module: P1Module; readonly content: Readonly<P1Content> };
}

function idAllocator(counter: { nextId: number }): IdAllocator {
  return {
    next: () => {
      const id = counter.nextId;
      counter.nextId += 1;
      return id;
    },
  };
}

export function phaseContext(state: { seed: number; nextId: number; rng: RngStore }): PhaseContext {
  return {
    random: (key) => stream(state.rng, state.seed, key),
    ids: idAllocator(state),
  };
}

/** Starts a new run from a seed: run world, species, and the start phase entered with its content. */
export function createRun(options: CreateRunOptions): Run {
  const seed = uint32Schema.parse(options.seed);
  const base = { seed, nextId: 1, rng: {} as RngStore };
  const ctx = phaseContext(base);
  const runWorld = createRunWorld(seed, options.runWorld, base.rng, ctx.ids);
  const species = createSpecies(options.startBody, options.parts);
  const { module, content } = options.phase;
  const rules = module.createRules(content);
  const phaseState = module.enter({ species, runWorld, carryover: null, rules }, ctx);
  const state: RunState = {
    seed,
    tick: 0,
    nextId: base.nextId,
    runWorld,
    species,
    phase: { id: module.id, state: phaseState },
    rng: base.rng,
    commandLog: [],
  };
  return { state, parts: options.parts, phase: { module, rules } };
}

/** Advances the simulation by one fixed tick (1/60 s of game time). */
export function tick(run: Run): void {
  const { state, phase } = run;
  phase.module.tick(state.phase.state, phase.rules, phaseContext(state));
  state.tick += 1;
}
