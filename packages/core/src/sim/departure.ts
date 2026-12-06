import type { CommandResult } from '../schemas/commands';
import type { DepartureChoices, DepartureStatus, TransitionBasePoints } from '../schemas/departure';
import type { RunWorld } from '../schemas/run-world';
import type { Species } from '../schemas/species';
import { recordDeparture } from '../species/chronicle';
import { p1P2CarryoverSchema } from '../transitions/p1-p2';
import { p2P3CarryoverSchema } from '../transitions/p2-p3';
import { p3P4aCarryoverSchema } from '../transitions/p3-p4a';
import { activePhase, stateOf } from './active-phase';
import { phaseContext } from './context';
import type { Run } from './run';

function pointsMatch(
  choices: Readonly<DepartureChoices>,
  basePoints: TransitionBasePoints,
): boolean {
  const { biology, ingenuity } = choices.ascensionPath;
  const { military, economy } = choices.values ?? { military: 0, economy: 0 };
  const all = [biology, ingenuity, military, economy];
  return (
    all.every((value) => value >= 0) &&
    biology + ingenuity === basePoints.ascensionPath &&
    military + economy === basePoints.values
  );
}

/** The values choice is required exactly when the phase reports a values tie (3→4a). */
function valuesChoiceMatches(
  choices: Readonly<DepartureChoices>,
  status: Extract<DepartureStatus, { ready: true }>,
): boolean {
  return (choices.valuesChoice !== undefined) === (status.valuesTie === true);
}

/**
 * `run.depart` (AD-8): checks the condition of the phase, then that the next phase is prepared,
 * then the distribution of the base points, then the values choice. Then `exit` of the active
 * phase, the chronicle entries of the departure, and `enter` of the next one; the carryover is
 * checked against its contract in `transitions/`.
 */
export function depart(run: Run, choices: Readonly<DepartureChoices>): CommandResult {
  const { state, phase, next } = run;
  const status = activePhase(run).departure(state.species);
  if (!status.ready) {
    return status.params
      ? { ok: false, reason: status.reason, params: status.params }
      : { ok: false, reason: status.reason };
  }
  if (!next) return { ok: false, reason: 'run.departure.notPrepared' };
  if (!pointsMatch(choices, status.basePoints)) {
    return {
      ok: false,
      reason: 'run.departure.points',
      params: { ascensionPath: status.basePoints.ascensionPath, values: status.basePoints.values },
    };
  }
  if (!valuesChoiceMatches(choices, status)) {
    return { ok: false, reason: 'run.departure.valuesChoice' };
  }

  const common = { species: state.species, runWorld: state.runWorld, choices };
  const leave = (out: { species: Species; runWorld: RunWorld }, from: 'p1' | 'p2' | 'p3') => {
    recordDeparture(out.species, from);
    state.species = out.species;
    state.runWorld = out.runWorld;
    return { species: out.species, runWorld: out.runWorld };
  };
  if (phase.id === 'p1' && next.id === 'p2') {
    const out = phase.module.exit({ ...common, state: stateOf(state, 'p1'), rules: phase.rules });
    const carryover = p1P2CarryoverSchema.parse(out.carryover);
    const entered = next.module.enter(
      { ...leave(out, 'p1'), carryover, rules: next.rules },
      phaseContext(state),
    );
    state.phase = { id: 'p2', state: entered };
  } else if (phase.id === 'p2' && next.id === 'p3') {
    const out = phase.module.exit({ ...common, state: stateOf(state, 'p2'), rules: phase.rules });
    const carryover = p2P3CarryoverSchema.parse(out.carryover);
    const entered = next.module.enter(
      { ...leave(out, 'p2'), carryover, rules: next.rules },
      phaseContext(state),
    );
    state.phase = { id: 'p3', state: entered };
  } else if (phase.id === 'p3' && next.id === 'p4a') {
    const out = phase.module.exit({ ...common, state: stateOf(state, 'p3'), rules: phase.rules });
    const carryover = p3P4aCarryoverSchema.parse(out.carryover);
    const entered = next.module.enter(
      { ...leave(out, 'p3'), carryover, rules: next.rules },
      phaseContext(state),
    );
    state.phase = { id: 'p4a', state: entered };
  } else {
    throw new Error(`no departure from ${phase.id} to ${next.id}`);
  }
  run.phase = next;
  run.next = null;
  return { ok: true };
}
