import type { CommandResult, Issuer, P4aCommand } from '../../schemas/commands';
import type { P4aFaction, P4aState } from '../../schemas/p4a-state';
import type { PhaseContext } from '../phase-module';
import { shipsOf } from './fleets';
import { isForeignWorld } from './invasion';
import type { P4aRules } from './rules';
import { travelTicks } from './rules';

/** The party a command acts for: the player's commands act for the player, the AI's for the antagonist. */
const FACTION_OF: Readonly<Partial<Record<Issuer, P4aFaction>>> = {
  player: 'player',
  antagonist: 'antagonist',
};

type Of<Type extends P4aCommand['type']> = Extract<P4aCommand, { type: Type }>;

function buildShip(state: P4aState, rules: P4aRules, faction: P4aFaction): CommandResult {
  const economy = state.economy[faction];
  if (shipsOf(state, faction) + economy.queue >= rules.maxShips) {
    return { ok: false, reason: 'p4a.buildShip.fleetFull', params: { max: rules.maxShips } };
  }
  if (economy.material < rules.ship.cost) {
    return { ok: false, reason: 'p4a.buildShip.material', params: { cost: rules.ship.cost } };
  }
  economy.material -= rules.ship.cost;
  economy.queue += 1;
  return { ok: true };
}

function moveFleet(
  state: P4aState,
  command: Of<'p4a.moveFleet'>,
  rules: P4aRules,
  ctx: PhaseContext,
  faction: P4aFaction,
): CommandResult {
  const { fleetId, worldId, ships } = command;
  const fleet = state.fleets.find((candidate) => candidate.id === fleetId);
  const to = state.worlds.find((world) => world.id === worldId);
  if (!fleet) return { ok: false, reason: 'p4a.moveFleet.unknown', params: { fleetId } };
  if (!to) return { ok: false, reason: 'p4a.moveFleet.unknown', params: { worldId } };
  if (fleet.faction !== faction) return { ok: false, reason: 'p4a.moveFleet.notOwn' };
  if (fleet.travel) return { ok: false, reason: 'p4a.moveFleet.moving' };
  if (ships > fleet.ships) {
    return { ok: false, reason: 'p4a.moveFleet.ships', params: { ships: fleet.ships } };
  }
  if (fleet.worldId === worldId) return { ok: false, reason: 'p4a.moveFleet.sameWorld' };

  const from = state.worlds.find((world) => world.id === fleet.worldId);
  if (!from) throw new Error(`world ${fleet.worldId} is missing`);
  const travel = {
    to: worldId,
    departedAtTick: state.elapsedTicks,
    arrivesAtTick: state.elapsedTicks + travelTicks(rules, from.position, to.position),
  };
  if (ships === fleet.ships) {
    fleet.travel = travel;
    fleet.invading = false;
  } else {
    fleet.ships -= ships;
    state.fleets.push({
      id: ctx.ids.next(),
      faction,
      worldId: fleet.worldId,
      ships,
      travel,
      invading: false,
    });
  }
  return { ok: true };
}

function invade(state: P4aState, command: Of<'p4a.invade'>, faction: P4aFaction): CommandResult {
  const fleet = state.fleets.find((candidate) => candidate.id === command.fleetId);
  if (!fleet) {
    return { ok: false, reason: 'p4a.invade.unknown', params: { fleetId: command.fleetId } };
  }
  if (fleet.faction !== faction) return { ok: false, reason: 'p4a.invade.notOwn' };
  if (fleet.travel || !isForeignWorld(state, faction, fleet.worldId)) {
    return { ok: false, reason: 'p4a.invade.notAtEnemy' };
  }
  fleet.invading = true;
  return { ok: true };
}

/**
 * Command handlers of phase 4a; each checks before it changes anything. The issuer decides the
 * party (player or antagonist); an invasion is only marked here, the next tick decides it.
 */
export function dispatchP4a(
  state: P4aState,
  command: P4aCommand,
  rules: P4aRules,
  ctx: PhaseContext,
  issuer: Issuer,
): CommandResult {
  if (state.outcome !== 'running') return { ok: false, reason: 'p4a.ended' };
  const faction = FACTION_OF[issuer];
  if (!faction) return { ok: false, reason: 'command.wrongIssuer', params: { type: command.type } };
  switch (command.type) {
    case 'p4a.buildShip':
      return buildShip(state, rules, faction);
    case 'p4a.moveFleet':
      return moveFleet(state, command, rules, ctx, faction);
    case 'p4a.invade':
      return invade(state, command, faction);
  }
}
