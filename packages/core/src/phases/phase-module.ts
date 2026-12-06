import type { IdAllocator } from '../run-world/run-world';
import type { Stream } from '../run-world/streams';
import type { CommandResult, Issuer } from '../schemas/commands';
import type { PhaseId } from '../schemas/common';
import type { DepartureChoices, DepartureStatus } from '../schemas/departure';
import type { RunWorld } from '../schemas/run-world';
import type { Species } from '../schemas/species';

/**
 * What a phase may use from the run besides its own state: its random streams, the id counter,
 * and the species, into which it writes at once what later phases need (AD-8).
 */
export interface PhaseContext {
  /** Stream `<phaseId>.<subsystem>`; each subsystem draws from its own stream (AD-9). */
  random(key: string): Stream;
  readonly ids: IdAllocator;
  readonly species: Species;
}

/** Input of `enter` (AD-8): species and run world after `exit`, the carryover, the rules. */
export interface PhaseEnterInput<Rules, Carryover> {
  readonly species: Readonly<Species>;
  readonly runWorld: Readonly<RunWorld>;
  readonly carryover: Carryover;
  readonly rules: Rules;
}

/** Input of `exit` (AD-8): the end state of the phase and the player's departure choices. */
export interface PhaseExitInput<State, Rules> {
  readonly species: Readonly<Species>;
  readonly runWorld: Readonly<RunWorld>;
  readonly state: Readonly<State>;
  readonly choices: Readonly<DepartureChoices>;
  readonly rules: Rules;
}

/** Output of `exit`: new species and run world (the inputs stay unchanged) and the carryover. */
export interface PhaseExitOutput<Carryover> {
  readonly species: Species;
  readonly runWorld: RunWorld;
  readonly carryover: Carryover;
}

/** A phase is its own module behind this interface (AD-8). */
export interface PhaseModule<
  Id extends PhaseId,
  Content,
  Rules,
  CarryoverIn,
  State,
  Command,
  View,
  CarryoverOut = never,
> {
  readonly id: Id;
  /** Converts the phase content once into per-tick values (AD-11). */
  createRules(content: Readonly<Content>): Rules;
  enter(input: PhaseEnterInput<Rules, CarryoverIn>, ctx: PhaseContext): State;
  tick(state: State, rules: Rules, ctx: PhaseContext): void;
  /**
   * Checks before it changes anything; a rejection leaves the state untouched. `issuer` is the
   * party that sent the command (AD-3).
   */
  dispatch(
    state: State,
    command: Command,
    rules: Rules,
    ctx: PhaseContext,
    issuer: Issuer,
  ): CommandResult;
  /** A view of the state without copying. */
  view(state: State, rules: Rules): View;
  /** "Departure possible?" of the phase; never changes anything. */
  departure(state: Readonly<State>, species: Readonly<Species>, rules: Rules): DepartureStatus;
  /** Pure: locks the axis, credits the base points, computes the carryover (AD-8). */
  exit?(input: PhaseExitInput<State, Rules>): PhaseExitOutput<CarryoverOut>;
  /**
   * The AI opponents of the phase as a pure function: it reads the state (and the species, as far
   * as the opponent sees it, AD-14) and returns commands, which the core sends through `dispatch`
   * with the issuer of the phase (`rival` in phase 3, `antagonist` in 4a) before each tick (AD-3).
   * It never changes anything itself.
   */
  ai?(state: Readonly<State>, rules: Rules, species: Readonly<Species>): Command[];
}
