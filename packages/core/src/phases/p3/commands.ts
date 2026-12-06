import type { CommandResult, Issuer, P3Command } from '../../schemas/commands';
import type { Faction, P3State } from '../../schemas/p3-state';
import { addBasePoints } from '../../species/species';
import type { PhaseContext } from '../phase-module';
import type { P3Rules } from './rules';

/** The party a command acts for: the player's commands move player units, the AI's rival units. */
const FACTION_OF: Readonly<Partial<Record<Issuer, Faction>>> = { player: 'player', rival: 'rival' };

function moveUnits(
  state: P3State,
  command: Extract<P3Command, { type: 'p3.moveUnits' }>,
  rules: P3Rules,
  issuer: Issuer,
): CommandResult {
  const { target } = command;
  if (target.x < 0 || target.y < 0 || target.x > rules.map.width || target.y > rules.map.height) {
    return { ok: false, reason: 'p3.moveUnits.outsideMap' };
  }
  const faction = FACTION_OF[issuer];
  const units = command.unitIds.map((id) => state.units.find((unit) => unit.id === id));
  for (const [i, unit] of units.entries()) {
    const unitId = command.unitIds[i] ?? 0;
    if (!unit) return { ok: false, reason: 'p3.moveUnits.unknown', params: { unitId } };
    if (unit.faction !== faction)
      return { ok: false, reason: 'p3.moveUnits.notOwn', params: { unitId } };
  }
  for (const unit of units) if (unit) unit.order = { x: target.x, y: target.y };
  return { ok: true };
}

function ageUp(
  state: P3State,
  command: Extract<P3Command, { type: 'p3.ageUp' }>,
  rules: P3Rules,
  ctx: PhaseContext,
): CommandResult {
  const index = rules.ages.indexOf(state.age);
  const next = rules.ages[index + 1];
  if (!next) return { ok: false, reason: 'p3.ageUp.maxAge' };
  const { military, economy } = command.values;
  if (military < 0 || economy < 0 || military + economy !== rules.ageUpPoints) {
    return { ok: false, reason: 'p3.ageUp.points', params: { points: rules.ageUpPoints } };
  }
  state.age = next;
  addBasePoints(ctx.species, {
    ascensionPath: { biology: 0, ingenuity: 0 },
    values: command.values,
  });
  return { ok: true };
}

/** Command handlers of phase 3; each checks before it changes anything. */
export function dispatchP3(
  state: P3State,
  command: P3Command,
  rules: P3Rules,
  ctx: PhaseContext,
  issuer: Issuer,
): CommandResult {
  if (state.outcome === 'lost') return { ok: false, reason: 'p3.lost' };
  switch (command.type) {
    case 'p3.moveUnits':
      return moveUnits(state, command, rules, issuer);
    case 'p3.ageUp':
      if (issuer !== 'player') return { ok: false, reason: 'p3.ageUp.notOwn' };
      return ageUp(state, command, rules, ctx);
  }
}
