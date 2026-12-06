import { phaseIdSchema } from '../schemas/common';
import type { PhaseId } from '../schemas/common';
import { commandSchema } from '../schemas/commands';
import type { Command, CommandResult, Issuer } from '../schemas/commands';
import { addPart } from '../species/body';
import { setBodyPlan } from '../species/species';
import { activePhase, AI_PHASE } from './active-phase';
import { phaseContext } from './context';
import { depart } from './departure';
import type { Run } from './run';

export { COMMAND_TYPES } from '../schemas/commands';

/** Phases in which the editor is open; E3 adds phase 2. */
export const EDITOR_PHASES: readonly PhaseId[] = ['p1'];

/** Areas only the player may use; the AI acts only through the commands of its phase (AD-3). */
const PLAYER_AREAS = ['run', 'editor'];

function commandType(command: unknown): string | null {
  if (typeof command !== 'object' || command === null || !('type' in command)) return null;
  return typeof command.type === 'string' ? command.type : null;
}

function areaOf(type: string): string | null {
  const dot = type.indexOf('.');
  return dot < 0 ? null : type.slice(0, dot);
}

/** Commands of a phase only in that phase, the editor only in editor phases, `run` always. */
function isForActivePhase(area: string | null, phase: PhaseId): boolean {
  if (area === null) return true;
  const areaPhase = phaseIdSchema.safeParse(area);
  if (areaPhase.success) return areaPhase.data === phase;
  if (area === 'editor') return EDITOR_PHASES.includes(phase);
  return true;
}

function handle(run: Run, command: Command, issuer: Issuer): CommandResult {
  const { state } = run;
  switch (command.type) {
    case 'editor.setBodyPlan':
      return setBodyPlan(state.species, command.bodyPlan);
    case 'editor.addPart':
      return addPart(state.species, run.parts, command.partId, command.appearance);
    case 'run.depart':
      return depart(run, command.choices);
    default:
      return activePhase(run).dispatch(command, phaseContext(state), issuer);
  }
}

/**
 * Takes a command between two ticks (AD-3): checks it against the schema and the active phase,
 * answers at once, and logs accepted commands with their tick and issuer. Rejections change
 * nothing.
 */
export function dispatch(run: Run, command: unknown, issuer: Issuer = 'player'): CommandResult {
  const type = commandType(command);
  if (type === null) return { ok: false, reason: 'command.invalid' };
  const area = areaOf(type);
  if (!isForActivePhase(area, run.state.phase.id)) {
    return { ok: false, reason: 'command.wrongPhase', params: { type } };
  }
  if (issuer !== 'player' && area !== null && PLAYER_AREAS.includes(area)) {
    return { ok: false, reason: 'command.wrongIssuer', params: { type } };
  }
  // An AI opponent (rival, antagonist) acts only in its own phase (AD-3).
  if (issuer !== 'player' && AI_PHASE[issuer] !== run.state.phase.id) {
    return { ok: false, reason: 'command.wrongIssuer', params: { type } };
  }
  const parsed = commandSchema.safeParse(command);
  if (!parsed.success) return { ok: false, reason: 'command.invalid', params: { type } };
  const result = handle(run, parsed.data, issuer);
  if (result.ok) run.state.commandLog.push({ tick: run.state.tick, issuer, command: parsed.data });
  return result;
}
