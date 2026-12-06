import { describe, expect, it } from 'vitest';
import { dispatch, runStateSchema, snapshot, tick } from '../src/index';
import type { P3State, Run } from '../src/index';
import { conquer, newRun, play, toP2, toP3, viewOf } from './fixtures';

const p3Of = (run: Run): P3State => {
  if (run.state.phase.id !== 'p3') throw new Error('not in phase 3');
  return run.state.phase.state;
};

const inP3 = (seed = 42) => {
  const run: Run = newRun(seed);
  toP2(run);
  toP3(run);
  return run;
};

const ids = (run: Run, faction: 'player' | 'rival') =>
  p3Of(run)
    .units.filter((unit) => unit.faction === faction)
    .map((unit) => unit.id);

describe('phase 3 grey (R7)', () => {
  it('starts with home, the first rival of the run world, warriors and the gatherers', () => {
    const run = inP3();
    const state = p3Of(run);
    expect(state.age).toBe('tribe');
    expect(state.gatherers).toBe(3);
    expect(state.rival.rivalId).toBe(run.state.runWorld.rivals[0]?.id);
    expect(ids(run, 'player')).toHaveLength(6);
    expect(ids(run, 'rival')).toHaveLength(7);
    expect(state.rival.attackerIds).toHaveLength(4);
    for (const unit of state.units) {
      const home = unit.faction === 'player' ? state.home.position : state.rival.position;
      expect(Math.hypot(unit.position.x - home.x, unit.position.y - home.y)).toBeLessThanOrEqual(
        1.5,
      );
    }
  });

  it('moves own units to a target at the warrior speed', () => {
    const run = inP3();
    const [id] = ids(run, 'player');
    if (id === undefined) throw new Error('no unit');
    const unit = () => p3Of(run).units.find((u) => u.id === id);
    const start = { ...unit()!.position };
    expect(dispatch(run, { type: 'p3.moveUnits', unitIds: [id], target: { x: 4, y: 20 } })).toEqual(
      {
        ok: true,
      },
    );
    tick(run);
    const moved = Math.hypot(unit()!.position.x - start.x, unit()!.position.y - start.y);
    expect(moved).toBeCloseTo(1.5 / 60, 10);
    play(run, 20);
    expect(unit()!.position).toEqual({ x: 4, y: 20 });
    expect(unit()!.order).toBeNull();
  });

  it('refuses orders for units of another party and targets outside the map', () => {
    const run = inP3();
    const [own] = ids(run, 'player');
    const [foreign] = ids(run, 'rival');
    const before = structuredClone(run.state);
    expect(
      dispatch(run, { type: 'p3.moveUnits', unitIds: [foreign], target: { x: 1, y: 1 } }),
    ).toMatchObject({ ok: false, reason: 'p3.moveUnits.notOwn' });
    expect(
      dispatch(run, { type: 'p3.moveUnits', unitIds: [own], target: { x: 1, y: 1 } }, 'rival'),
    ).toMatchObject({ ok: false, reason: 'p3.moveUnits.notOwn' });
    expect(
      dispatch(run, { type: 'p3.moveUnits', unitIds: [own], target: { x: 25, y: 1 } }),
    ).toMatchObject({ ok: false, reason: 'p3.moveUnits.outsideMap' });
    expect(
      dispatch(run, { type: 'p3.moveUnits', unitIds: [own, 9999], target: { x: 1, y: 1 } }),
    ).toMatchObject({ ok: false, reason: 'p3.moveUnits.unknown' });
    expect(run.state).toStrictEqual(before);
  });

  it('lets the rival act only through commands of its phase (AD-3)', () => {
    const run = inP3();
    const before = structuredClone(run.state);
    expect(
      dispatch(run, { type: 'p3.ageUp', values: { military: 3, economy: 0 } }, 'rival'),
    ).toMatchObject({ ok: false, reason: 'p3.ageUp.notOwn' });
    expect(
      dispatch(
        run,
        { type: 'run.depart', choices: { ascensionPath: { biology: 0, ingenuity: 0 } } },
        'rival',
      ),
    ).toMatchObject({ ok: false, reason: 'command.wrongIssuer' });
    expect(run.state).toStrictEqual(before);
  });

  it('sends the rival attack as a logged command after the attack time', () => {
    const run = inP3();
    const attackers = [...p3Of(run).rival.attackerIds];
    play(run, 119);
    expect(run.state.commandLog.filter((e) => e.issuer === 'rival')).toEqual([]);
    play(run, 2);
    const rivalCommands = run.state.commandLog.filter((e) => e.issuer === 'rival');
    expect(rivalCommands).toHaveLength(1);
    expect(rivalCommands[0]?.command).toEqual({
      type: 'p3.moveUnits',
      unitIds: attackers,
      target: p3Of(run).home.position,
    });
  });

  it('ages up once with the values points into the species', () => {
    const run = inP3();
    const values = run.state.species.pointPools.values;
    const before = structuredClone(run.state);
    expect(dispatch(run, { type: 'p3.ageUp', values: { military: 2, economy: 2 } })).toMatchObject({
      ok: false,
      reason: 'p3.ageUp.points',
    });
    expect(dispatch(run, { type: 'p3.ageUp', values: { military: 4, economy: -1 } })).toMatchObject(
      { ok: false, reason: 'p3.ageUp.points' },
    );
    expect(run.state).toStrictEqual(before);
    expect(dispatch(run, { type: 'p3.ageUp', values: { military: 2, economy: 1 } })).toEqual({
      ok: true,
    });
    expect(p3Of(run).age).toBe('village');
    expect(run.state.species.pointPools.values.military.basePoints).toBe(1 + 2);
    expect(run.state.species.pointPools.values.economy.basePoints).toBe(1 + 1);
    expect(values).toBe(run.state.species.pointPools.values);
    expect(viewOf(snapshot(run), 'p3').p3.nextAge).toBeNull();
    const after = structuredClone(run.state);
    expect(dispatch(run, { type: 'p3.ageUp', values: { military: 3, economy: 0 } })).toMatchObject({
      ok: false,
      reason: 'p3.ageUp.maxAge',
    });
    expect(run.state).toStrictEqual(after);
  });

  it('conquers the rival by holding its settlement; the phase runs on', () => {
    const run = inP3();
    conquer(run);
    const state = p3Of(run);
    expect(state.rival.takenOver).toBe(true);
    expect(state.outcome).toBe('running');
    const elapsed = state.elapsedTicks;
    tick(run);
    expect(p3Of(run).elapsedTicks).toBe(elapsed + 1);
  });

  it('is lost when the rival holds the home settlement; ticks and commands stop', () => {
    const run = inP3();
    dispatch(run, { type: 'p3.moveUnits', unitIds: ids(run, 'player'), target: { x: 0, y: 24 } });
    play(run, 160);
    expect(p3Of(run).outcome).toBe('lost');
    const phase = structuredClone(run.state.phase);
    play(run, 5);
    expect(run.state.phase).toStrictEqual(phase);
    const before = structuredClone(run.state);
    expect(dispatch(run, { type: 'p3.ageUp', values: { military: 3, economy: 0 } })).toMatchObject({
      ok: false,
      reason: 'p3.lost',
    });
    expect(run.state).toStrictEqual(before);
  });

  it('survives JSON → back unchanged', () => {
    const run = inP3(5);
    dispatch(run, { type: 'p3.ageUp', values: { military: 0, economy: 3 } });
    play(run, 130);
    expect(run.state).toStrictEqual(JSON.parse(JSON.stringify(run.state)) as unknown);
    expect(runStateSchema.parse(run.state)).toStrictEqual(run.state);
  });
});

describe('phase 3 melee order', () => {
  it('gives the same result whatever the order of the units', () => {
    const forward: Run = newRun(9);
    toP2(forward);
    toP3(forward);
    const backward: Run = newRun(9);
    toP2(backward);
    toP3(backward);
    p3Of(backward).units.reverse();
    const own = ids(forward, 'player');
    const order = { type: 'p3.moveUnits', unitIds: own, target: p3Of(forward).rival.position };
    expect(dispatch(forward, order)).toEqual({ ok: true });
    expect(dispatch(backward, order)).toEqual({ ok: true });
    play(forward, 30);
    play(backward, 30);
    const byId = (run: Run) => [...p3Of(run).units].sort((a, b) => a.id - b.id);
    expect(p3Of(forward).units.some((unit) => unit.hitPoints < 100)).toBe(true);
    expect(byId(backward)).toStrictEqual(byId(forward));
  });
});
