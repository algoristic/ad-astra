import { phaseIdSchema } from '../schemas/common';
import type { PhaseId } from '../schemas/common';
import { commandSchema } from '../schemas/commands';
import type { Command, CommandResult } from '../schemas/commands';
import { addPart } from '../species/body';
import { setBodyPlan } from '../species/species';
import { phaseContext } from './run';
import type { Run } from './run';

export { COMMAND_TYPES } from '../schemas/commands';

/** Phases in which the editor is open; E3 adds phase 2. */
export const EDITOR_PHASES: readonly PhaseId[] = ['p1'];

function commandType(command: unknown): string | null {
  if (typeof command !== 'object' || command === null || !('type' in command)) return null;
  return typeof command.type === 'string' ? command.type : null;
}

function isForActivePhase(type: string, phase: PhaseId): boolean {
  const dot = type.indexOf('.');
  if (dot < 0) return true;
  const area = type.slice(0, dot);
  const areaPhase = phaseIdSchema.safeParse(area);
  if (areaPhase.success) return areaPhase.data === phase;
  if (area === 'editor') return EDITOR_PHASES.includes(phase);
  return true;
}

function handle(run: Run, command: Command): CommandResult {
  const { state } = run;
  switch (command.type) {
    case 'editor.setBodyPlan':
      return setBodyPlan(state.species, command.bodyPlan);
    case 'editor.addPart':
      return addPart(state.species, run.parts, command.partId, command.appearance);
    default:
      return run.phase.module.dispatch(
        state.phase.state,
        command,
        run.phase.rules,
        phaseContext(state),
      );
  }
}

/**
 * Takes a command between two ticks (AD-3): checks it against the schema and the active phase,
 * answers at once, and logs accepted commands with their tick. Rejections change nothing.
 */
export function dispatch(run: Run, command: unknown): CommandResult {
  const type = commandType(command);
  if (type === null) return { ok: false, reason: 'command.invalid' };
  if (!isForActivePhase(type, run.state.phase.id)) {
    return { ok: false, reason: 'command.wrongPhase', params: { type } };
  }
  const parsed = commandSchema.safeParse(command);
  if (!parsed.success) return { ok: false, reason: 'command.invalid', params: { type } };
  const result = handle(run, parsed.data);
  if (result.ok) run.state.commandLog.push({ tick: run.state.tick, command: parsed.data });
  return result;
}
