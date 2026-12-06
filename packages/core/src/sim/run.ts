import type { P1Module } from '../phases/p1';
import type { P2Module } from '../phases/p2';
import type { P3Module } from '../phases/p3';
import type { P4aModule } from '../phases/p4a';
import { createRunWorld } from '../run-world/run-world';
import type { RngStore } from '../run-world/streams';
import { uint32Schema } from '../schemas/common';
import type { P1Content } from '../schemas/content/p1-content';
import type { P2Content } from '../schemas/content/p2-content';
import type { P3Content } from '../schemas/content/p3-content';
import type { P4aContent } from '../schemas/content/p4a-content';
import type { PartsContent } from '../schemas/content/parts';
import type { RunWorldContent } from '../schemas/content/run-world-content';
import type { RunState } from '../schemas/run-state';
import { createSpecies } from '../species/species';
import type { StartPart } from '../species/species';
import { activePhase } from './active-phase';
import type { ActivePhase, NextPhase } from './active-phase';
import { dispatch } from './commands';
import { phaseContext } from './context';

export type { ActivePhase, NextPhase } from './active-phase';

/**
 * A running game: the JSON-only state plus the content it was entered with. `tick` and `dispatch`
 * change `state` in place; only the core changes it. `next` is the following phase that the app
 * loaded ahead (`prepareDeparture`); it is no game state.
 */
export interface Run {
  readonly state: RunState;
  readonly parts: Readonly<PartsContent>;
  phase: ActivePhase;
  next: NextPhase | null;
}

export interface CreateRunOptions {
  readonly seed: number;
  readonly runWorld: Readonly<RunWorldContent>;
  readonly parts: Readonly<PartsContent>;
  readonly startBody: readonly StartPart[];
  readonly phase: { readonly module: P1Module; readonly content: Readonly<P1Content> };
}

/** Starts a new run from a seed: run world, species, and the start phase entered with its content. */
export function createRun(options: CreateRunOptions): Run {
  const seed = uint32Schema.parse(options.seed);
  const species = createSpecies(options.startBody, options.parts);
  const base = { seed, nextId: 1, rng: {} as RngStore, species };
  const ctx = phaseContext(base);
  const runWorld = createRunWorld(seed, options.runWorld, base.rng, ctx.ids);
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
  return { state, parts: options.parts, phase: { id: module.id, module, rules }, next: null };
}

/** The phase that follows each phase; phase 4a ends the MVP. */
const FOLLOWS: Readonly<Record<ActivePhase['id'], NextPhase['id'] | null>> = {
  p1: 'p2',
  p2: 'p3',
  p3: 'p4a',
  p4a: null,
};

/**
 * Hands the core the module of the following phase that the app loaded ahead, with its content.
 * `run.depart` uses it; without it the departure is refused with `run.departure.notPrepared`.
 * A module that does not follow the active phase is a programming error.
 */
export function prepareDeparture(run: Run, module: P2Module, content: Readonly<P2Content>): void;
export function prepareDeparture(run: Run, module: P3Module, content: Readonly<P3Content>): void;
export function prepareDeparture(run: Run, module: P4aModule, content: Readonly<P4aContent>): void;
export function prepareDeparture(
  run: Run,
  module: P2Module | P3Module | P4aModule,
  content: Readonly<P2Content> | Readonly<P3Content> | Readonly<P4aContent>,
): void {
  if (FOLLOWS[run.phase.id] !== module.id) {
    throw new Error(`${module.id} does not follow ${run.phase.id}`);
  }
  switch (module.id) {
    case 'p2':
      run.next = { id: 'p2', module, rules: module.createRules(content as P2Content) };
      return;
    case 'p3':
      run.next = { id: 'p3', module, rules: module.createRules(content as P3Content) };
      return;
    case 'p4a':
      run.next = { id: 'p4a', module, rules: module.createRules(content as P4aContent) };
      return;
  }
}

/**
 * Advances the simulation by one fixed tick (1/60 s of game time). The AI of the phase acts first,
 * through `dispatch` like the player, with the issuer of the phase (AD-3).
 */
export function tick(run: Run): void {
  const phase = activePhase(run);
  if (phase.aiIssuer) {
    for (const command of phase.ai(run.state.species)) dispatch(run, command, phase.aiIssuer);
  }
  activePhase(run).tick(phaseContext(run.state));
  run.state.tick += 1;
}
