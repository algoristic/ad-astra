import { describe, expect, it } from 'vitest';
import { dispatch, runStateSchema, snapshot, tick } from '../src/index';
import type { P4aState, Run } from '../src/index';
import { p4aModule } from '../src/p4a';
import {
  deepFreeze,
  newRun,
  p4aContent,
  p4aStateOf,
  play,
  toP2,
  toP3,
  toP4a,
  viewOf,
  winP4a,
} from './fixtures';

const inP4a = (seed = 42): Run => {
  const run: Run = newRun(seed);
  toP2(run);
  toP3(run);
  toP4a(run);
  return run;
};

/** A rejected command changes nothing (AD-3). */
const rejected = (run: Run, command: unknown, reason: string, issuer?: 'antagonist' | 'rival') => {
  const before = structuredClone(run.state);
  expect(dispatch(run, command, issuer)).toMatchObject({ ok: false, reason });
  expect(run.state).toStrictEqual(before);
};

const accepted = (run: Run, command: unknown) =>
  expect(dispatch(run, command)).toEqual({ ok: true });

const playerFleets = (state: P4aState) => state.fleets.filter((f) => f.faction === 'player');
const homeFleet = (state: P4aState) =>
  playerFleets(state).find((f) => f.travel === null && f.worldId === state.homes.player);

/** Builds `count` ships at the start material and waits until they are done. */
function buildShips(run: Run, count: number): void {
  for (let i = 0; i < count; i += 1) accepted(run, { type: 'p4a.buildShip' });
  play(run, p4aContent.ship.buildSeconds * count);
}

describe('phase 4a grey: start (R8)', () => {
  it('starts with the home world, the antagonist of the run world and its start fleet', () => {
    const run = inP4a();
    const state = p4aStateOf(run);
    expect(state.antagonistId).toBe(run.state.runWorld.antagonist.id);
    expect(state.worlds.map((w) => w.owner)).toEqual(['player', 'antagonist']);
    expect(state.economy.player.material).toBe(100);
    expect(state.fleets).toEqual([
      expect.objectContaining({ faction: 'antagonist', ships: 3, worldId: state.homes.antagonist }),
    ]);
    expect(state.outcome).toBe('running');
    expect(run.state.species.verbSet).toBe('base');
    expect(viewOf(snapshot(run), 'p4a').p4a.playerShips).toBe(0);
  });

  it('has the same start world and antagonist verb set for the same seed (AD-9)', () => {
    const a = inP4a(11);
    const b = inP4a(11);
    expect(a.state.phase).toStrictEqual(b.state.phase);
    expect(a.state.runWorld.antagonist).toStrictEqual(b.state.runWorld.antagonist);
    expect(['base', 'swarm', 'traders']).toContain(a.state.runWorld.antagonist.verbSet);
  });
});

describe('phase 4a: build ships', () => {
  it('pays the material at once and puts the ship into the home fleet after the build time', () => {
    const run = inP4a();
    accepted(run, { type: 'p4a.buildShip' });
    const state = p4aStateOf(run);
    expect(state.economy.player.material).toBe(50);
    expect(state.economy.player.queue).toBe(1);
    play(run, p4aContent.ship.buildSeconds - 1);
    expect(homeFleet(state)).toBeUndefined();
    play(run, 1);
    expect(homeFleet(p4aStateOf(run))?.ships).toBe(1);
    expect(p4aStateOf(run).economy.player.queue).toBe(0);
  });

  it('refuses without enough material and with a full fleet', () => {
    const run = inP4a();
    accepted(run, { type: 'p4a.buildShip' });
    accepted(run, { type: 'p4a.buildShip' });
    rejected(run, { type: 'p4a.buildShip' }, 'p4a.buildShip.material');
    p4aStateOf(run).economy.player.material = 10_000;
    for (let i = 2; i < p4aContent.fleet.maxShips; i += 1) accepted(run, { type: 'p4a.buildShip' });
    rejected(run, { type: 'p4a.buildShip' }, 'p4a.buildShip.fleetFull');
  });

  it('earns material per second of game time', () => {
    const run = inP4a();
    play(run, 10);
    expect(p4aStateOf(run).economy.player.material).toBeCloseTo(100 + 2 * 10, 6);
  });
});

describe('phase 4a: move fleets', () => {
  it('sends part of a fleet, which arrives after the travel time (30 s)', () => {
    const run = inP4a();
    buildShips(run, 2);
    const state = p4aStateOf(run);
    const home = homeFleet(state)!;
    const worldId = state.homes.antagonist;
    accepted(run, { type: 'p4a.moveFleet', fleetId: home.id, worldId, ships: 1 });
    expect(home.ships).toBe(1);
    const moving = playerFleets(state).find((f) => f.travel !== null)!;
    expect(moving.ships).toBe(1);
    const travel = moving.travel!;
    expect(travel.arrivesAtTick - travel.departedAtTick).toBe(30 * 60);
    play(run, 29);
    expect(moving.travel).not.toBeNull();
    play(run, 1);
    expect(moving.travel).toBeNull();
    expect(moving.worldId).toBe(worldId);
  });

  it('merges an arrival into the standing own fleet', () => {
    const run = inP4a();
    buildShips(run, 2);
    const state = p4aStateOf(run);
    const home = homeFleet(state)!;
    accepted(run, {
      type: 'p4a.moveFleet',
      fleetId: home.id,
      worldId: state.homes.antagonist,
      ships: 2,
    });
    play(run, 30);
    const away = playerFleets(state).find((f) => f.worldId === state.homes.antagonist)!;
    accepted(run, {
      type: 'p4a.moveFleet',
      fleetId: away.id,
      worldId: state.homes.player,
      ships: 2,
    });
    accepted(run, { type: 'p4a.buildShip' });
    play(run, 30);
    expect(playerFleets(p4aStateOf(run))).toHaveLength(1);
    expect(homeFleet(p4aStateOf(run))?.ships).toBe(3);
  });

  it('refuses unknown, foreign, moving fleets, too many ships and the own world', () => {
    const run = inP4a();
    buildShips(run, 1);
    const state = p4aStateOf(run);
    const home = homeFleet(state)!;
    const enemy = state.fleets.find((f) => f.faction === 'antagonist')!;
    const to = state.homes.antagonist;
    const move = (fleetId: number, ships = 1, worldId = to) => ({
      type: 'p4a.moveFleet',
      fleetId,
      worldId,
      ships,
    });
    rejected(run, move(9999), 'p4a.moveFleet.unknown');
    rejected(run, move(home.id, 1, 9999), 'p4a.moveFleet.unknown');
    rejected(run, move(enemy.id), 'p4a.moveFleet.notOwn');
    rejected(run, move(home.id, 2), 'p4a.moveFleet.ships');
    rejected(run, move(home.id, 1, state.homes.player), 'p4a.moveFleet.sameWorld');
    rejected(run, { ...move(home.id), ships: 0 }, 'command.invalid');
    accepted(run, move(home.id));
    rejected(run, move(home.id, 1, state.homes.player), 'p4a.moveFleet.moving');
  });
});

describe('phase 4a: invasion and auto-combat (R8)', () => {
  it('refuses an invasion away from a foreign world', () => {
    const run = inP4a();
    buildShips(run, 1);
    const home = homeFleet(p4aStateOf(run))!;
    rejected(run, { type: 'p4a.invade', fleetId: home.id }, 'p4a.invade.notAtEnemy');
    rejected(run, { type: 'p4a.invade', fleetId: 9999 }, 'p4a.invade.unknown');
    const enemy = p4aStateOf(run).fleets.find((f) => f.faction === 'antagonist')!;
    rejected(run, { type: 'p4a.invade', fleetId: enemy.id }, 'p4a.invade.notOwn');
  });

  it('decides the fight in the next tick, not in the command; a lost fight costs the fleet', () => {
    const run = inP4a();
    buildShips(run, 1);
    const state = p4aStateOf(run);
    const home = homeFleet(state)!;
    const worldId = state.homes.antagonist;
    accepted(run, { type: 'p4a.moveFleet', fleetId: home.id, worldId, ships: 1 });
    play(run, 30);
    const before = structuredClone(state.fleets);
    accepted(run, { type: 'p4a.invade', fleetId: home.id });
    expect(state.combats).toEqual([]);
    expect(state.fleets.map((f) => f.ships)).toEqual(before.map((f) => f.ships));
    expect(run.state.rng['p4a.combat']).toBeUndefined();
    tick(run);
    const after = p4aStateOf(run);
    expect(after.combats).toHaveLength(1);
    expect(after.combats[0]).toMatchObject({ attacker: 'player', winner: 'antagonist' });
    expect(playerFleets(after)).toEqual([]);
    expect(after.outcome).toBe('running');
    expect(run.state.rng['p4a.combat']).toBeDefined();
  });

  it('pauses: without ticks an ordered invasion is not decided (R13)', () => {
    const run = inP4a();
    buildShips(run, 1);
    const state = p4aStateOf(run);
    const home = homeFleet(state)!;
    accepted(run, {
      type: 'p4a.moveFleet',
      fleetId: home.id,
      worldId: state.homes.antagonist,
      ships: 1,
    });
    play(run, 30);
    accepted(run, { type: 'p4a.invade', fleetId: home.id });
    const paused = structuredClone(run.state.phase);
    // The app sends no ticks while paused or while a menu is open (AD-3).
    expect(run.state.phase).toStrictEqual(paused);
    expect(p4aStateOf(run).combats).toEqual([]);
  });

  it('wins the run by taking the home world of the antagonist; then nothing runs on', () => {
    const run = inP4a(11);
    winP4a(run);
    const state = p4aStateOf(run);
    expect(state.outcome).toBe('won');
    expect(state.worlds.find((w) => w.id === state.homes.antagonist)?.owner).toBe('player');
    expect(state.combats.at(-1)).toMatchObject({ attacker: 'player', winner: 'player' });
    const phase = structuredClone(run.state.phase);
    play(run, 5);
    expect(run.state.phase).toStrictEqual(phase);
    rejected(run, { type: 'p4a.buildShip' }, 'p4a.ended');
    expect(viewOf(snapshot(run), 'p4a').p4a.outcome).toBe('won');
  });

  it('is lost when the antagonist takes the home world (idle player)', () => {
    const run = inP4a();
    play(run, 120);
    const state = p4aStateOf(run);
    expect(state.outcome).toBe('lost');
    expect(state.combats.at(-1)).toMatchObject({ attacker: 'antagonist', winner: 'antagonist' });
    rejected(run, { type: 'p4a.buildShip' }, 'p4a.ended');
    const phase = structuredClone(run.state.phase);
    play(run, 5);
    expect(run.state.phase).toStrictEqual(phase);
  });
});

describe('phase 4a: the antagonist AI (AD-3)', () => {
  it('acts only through logged commands with the issuer antagonist', () => {
    const run = inP4a();
    play(run, 100);
    const types = new Set(
      run.state.commandLog.filter((e) => e.issuer === 'antagonist').map((e) => e.command.type),
    );
    expect(types).toEqual(new Set(['p4a.buildShip', 'p4a.moveFleet', 'p4a.invade']));
  });

  it('holds back while the player home fleet is strong enough', () => {
    const run = inP4a();
    p4aStateOf(run).economy.player.material = 10_000;
    for (let i = 0; i < 6; i += 1) accepted(run, { type: 'p4a.buildShip' });
    play(run, 180);
    const state = p4aStateOf(run);
    expect(state.outcome).toBe('running');
    expect(state.fleets.filter((f) => f.faction === 'antagonist' && f.travel)).toEqual([]);
  });

  it('is pure: AI and departure change neither state nor species', () => {
    const run = inP4a();
    const state = deepFreeze(structuredClone(p4aStateOf(run)));
    const species = deepFreeze(structuredClone(run.state.species));
    if (run.phase.id !== 'p4a') throw new Error('not in phase 4a');
    expect(p4aModule.ai(state, run.phase.rules, species).length).toBeGreaterThan(0);
    expect(p4aModule.departure(state, species, run.phase.rules).ready).toBe(false);
  });

  it('only the antagonist sends as AI in phase 4a, only the rival in phase 3', () => {
    const run = inP4a();
    rejected(run, { type: 'p4a.buildShip' }, 'command.wrongIssuer', 'rival');
    expect(dispatch(run, { type: 'p4a.buildShip' }, 'antagonist')).toEqual({ ok: true });
    const p3: Run = newRun();
    toP2(p3);
    toP3(p3);
    const before = structuredClone(p3.state);
    expect(
      dispatch(p3, { type: 'p3.moveUnits', unitIds: [1], target: { x: 1, y: 1 } }, 'antagonist'),
    ).toMatchObject({ ok: false, reason: 'command.wrongIssuer' });
    expect(p3.state).toStrictEqual(before);
  });
});

describe('phase 4a state', () => {
  it('survives JSON → back unchanged', () => {
    const run = inP4a(5);
    buildShips(run, 2);
    play(run, 100);
    expect(run.state).toStrictEqual(JSON.parse(JSON.stringify(run.state)) as unknown);
    expect(runStateSchema.parse(run.state)).toStrictEqual(run.state);
  });
});
