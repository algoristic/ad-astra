import type { IdAllocator } from '../run-world/run-world';
import type { Stream } from '../run-world/streams';
import type { CommandResult } from '../schemas/commands';
import type { PhaseId } from '../schemas/common';
import type { RunWorld } from '../schemas/run-world';
import type { Species } from '../schemas/species';

/** What a phase may use from the run besides its own state: its random streams and the id counter. */
export interface PhaseContext {
  /** Stream `<phaseId>.<subsystem>`; each subsystem draws from its own stream (AD-9). */
  random(key: string): Stream;
  readonly ids: IdAllocator;
}

/** Input of `enter` (AD-8). Phase 1 has no carryover; Story 1.2 adds `exit` and carryovers. */
export interface PhaseEnterInput<Rules, Carryover> {
  readonly species: Readonly<Species>;
  readonly runWorld: Readonly<RunWorld>;
  readonly carryover: Carryover;
  readonly rules: Rules;
}

/** A phase is its own module behind this interface (AD-8). */
export interface PhaseModule<Id extends PhaseId, Content, Rules, Carryover, State, Command, View> {
  readonly id: Id;
  /** Converts the phase content once into per-tick values (AD-11). */
  createRules(content: Readonly<Content>): Rules;
  enter(input: PhaseEnterInput<Rules, Carryover>, ctx: PhaseContext): State;
  tick(state: State, rules: Rules, ctx: PhaseContext): void;
  /** Checks before it changes anything; a rejection leaves the state untouched. */
  dispatch(state: State, command: Command, rules: Rules, ctx: PhaseContext): CommandResult;
  /** A view of the state without copying. */
  view(state: State, rules: Rules): View;
}
