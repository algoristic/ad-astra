import type { P1Module, P1Rules } from '../phases/p1';
import type { P2Module, P2Rules } from '../phases/p2';
import type { P3Module, P3Rules } from '../phases/p3';
import type { PhaseContext } from '../phases/phase-module';
import type { Command, CommandResult, Issuer } from '../schemas/commands';
import type { DepartureStatus } from '../schemas/departure';
import type { PhaseState, RunState } from '../schemas/run-state';
import type { Species } from '../schemas/species';

/** The phase that runs now with its rules; `id` ties it to `state.phase.id`. */
export type ActivePhase =
  | { readonly id: 'p1'; readonly module: P1Module; readonly rules: P1Rules }
  | { readonly id: 'p2'; readonly module: P2Module; readonly rules: P2Rules }
  | { readonly id: 'p3'; readonly module: P3Module; readonly rules: P3Rules };

/** A phase that may follow the active one, prepared with its rules by `prepareDeparture`. */
export type NextPhase = Exclude<ActivePhase, { id: 'p1' }>;

export type PhaseStateOf<Id extends PhaseState['id']> = Extract<PhaseState, { id: Id }>['state'];

/** The state of phase `id`; a mismatch between run and state is a programming error. */
export function stateOf<Id extends PhaseState['id']>(state: RunState, id: Id): PhaseStateOf<Id> {
  if (state.phase.id !== id) throw new Error(`active phase is ${state.phase.id}, not ${id}`);
  return state.phase.state as PhaseStateOf<Id>;
}

/** The active phase with module, rules and state bound together. */
export interface BoundPhase {
  tick(ctx: PhaseContext): void;
  dispatch(command: Command, ctx: PhaseContext, issuer: Issuer): CommandResult;
  departure(species: Readonly<Species>): DepartureStatus;
  ai(): Command[];
}

interface ModuleParts<State, Rules, PhaseCommand> {
  tick(state: State, rules: Rules, ctx: PhaseContext): void;
  dispatch(
    state: State,
    command: PhaseCommand,
    rules: Rules,
    ctx: PhaseContext,
    issuer: Issuer,
  ): CommandResult;
  departure(state: Readonly<State>, species: Readonly<Species>, rules: Rules): DepartureStatus;
  ai?(state: Readonly<State>, rules: Rules): PhaseCommand[];
}

function bind<State, Rules, PhaseCommand extends Command>(
  module: ModuleParts<State, Rules, PhaseCommand>,
  rules: Rules,
  state: State,
  prefix: string,
): BoundPhase {
  const owns = (command: Command): command is PhaseCommand => command.type.startsWith(prefix);
  return {
    tick: (ctx) => module.tick(state, rules, ctx),
    dispatch: (command, ctx, issuer) => {
      if (!owns(command)) throw new Error(`${command.type} is not a command of this phase`);
      return module.dispatch(state, command, rules, ctx, issuer);
    },
    departure: (species) => module.departure(state, species, rules),
    ai: () => module.ai?.(state, rules) ?? [],
  };
}

export function activePhase(run: {
  readonly state: RunState;
  readonly phase: ActivePhase;
}): BoundPhase {
  const { phase, state } = run;
  switch (phase.id) {
    case 'p1':
      return bind(phase.module, phase.rules, stateOf(state, 'p1'), 'p1.');
    case 'p2':
      return bind(phase.module, phase.rules, stateOf(state, 'p2'), 'p2.');
    case 'p3':
      return bind(phase.module, phase.rules, stateOf(state, 'p3'), 'p3.');
  }
}
