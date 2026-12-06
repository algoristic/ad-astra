import type { CommandResult } from '../schemas/commands';
import type { DepartureChoices, TransitionBasePoints } from '../schemas/departure';
import { p1P2CarryoverSchema } from '../transitions/p1-p2';
import { p2P3CarryoverSchema } from '../transitions/p2-p3';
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

/**
 * `run.depart` (AD-8): checks the condition of the phase, then that the next phase is prepared,
 * then the distribution of the base points. Then `exit` of the active phase and `enter` of the
 * next one; the carryover is checked against its contract in `transitions/`.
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

  const common = { species: state.species, runWorld: state.runWorld, choices };
  if (phase.id === 'p1' && next.id === 'p2') {
    const out = phase.module.exit({ ...common, state: stateOf(state, 'p1'), rules: phase.rules });
    const carryover = p1P2CarryoverSchema.parse(out.carryover);
    state.species = out.species;
    state.runWorld = out.runWorld;
    const entered = next.module.enter(
      { species: out.species, runWorld: out.runWorld, carryover, rules: next.rules },
      phaseContext(state),
    );
    state.phase = { id: 'p2', state: entered };
  } else if (phase.id === 'p2' && next.id === 'p3') {
    const out = phase.module.exit({ ...common, state: stateOf(state, 'p2'), rules: phase.rules });
    const carryover = p2P3CarryoverSchema.parse(out.carryover);
    state.species = out.species;
    state.runWorld = out.runWorld;
    const entered = next.module.enter(
      { species: out.species, runWorld: out.runWorld, carryover, rules: next.rules },
      phaseContext(state),
    );
    state.phase = { id: 'p3', state: entered };
  } else {
    throw new Error(`no departure from ${phase.id} to ${next.id}`);
  }
  run.phase = next;
  run.next = null;
  return { ok: true };
}
