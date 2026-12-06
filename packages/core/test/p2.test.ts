import { describe, expect, it } from 'vitest';
import { dispatch, runStateSchema, snapshot, tick } from '../src/index';
import type { P2State, Run } from '../src/index';
import { gatherGroup, newRun, play, toP2, viewOf } from './fixtures';

const p2Of = (run: Run): P2State => {
  if (run.state.phase.id !== 'p2') throw new Error('not in phase 2');
  return run.state.phase.state;
};

const inP2 = (seed = 42) => {
  const run: Run = newRun(seed);
  toP2(run);
  return run;
};

describe('phase 2 grey (R6)', () => {
  it('starts in the middle of its own map with wild animals and the carryover', () => {
    const run = inP2();
    const state = p2Of(run);
    expect(state.leader.position).toEqual({ x: 1000, y: 1000 });
    expect(state.animals).toHaveLength(8);
    expect(state.group).toEqual([]);
    expect(state.bonusPartLevels).toBe(0);
    expect(Object.keys(run.state.rng)).toContain('p2.map');
  });

  it('walks with the speed along the heading and turns with the turn rate', () => {
    const run = inP2();
    dispatch(run, { type: 'p2.setThrust', thrust: 1 });
    tick(run);
    expect(p2Of(run).leader.position.x).toBeCloseTo(1000 + 160 / 60, 10);
    dispatch(run, { type: 'p2.setTurn', turn: 1 });
    tick(run);
    expect(p2Of(run).leader.heading).toBeCloseTo(3 / 60, 10);
  });

  it('turns towards the mouse direction and stays inside the map', () => {
    const run = inP2();
    dispatch(run, { type: 'p2.setSteerDirection', direction: Math.PI / 2 });
    play(run, 1);
    expect(p2Of(run).leader.heading).toBeCloseTo(Math.PI / 2, 10);
    play(run, 20);
    expect(p2Of(run).leader.position.y).toBe(2000);
  });

  it('lets animals in the join radius join; the group follows the leader', () => {
    const run = inP2(7);
    gatherGroup(run, 3);
    const state = p2Of(run);
    expect(state.group).toHaveLength(2);
    expect(viewOf(snapshot(run), 'p2').p2.groupSize).toBe(3);
    dispatch(run, { type: 'p2.setThrust', thrust: 1 });
    play(run, 5);
    const [first, second] = state.group.map((id) => state.animals.find((a) => a.id === id));
    if (!first || !second) throw new Error('group members missing');
    const gap = (a: { x: number; y: number }, b: { x: number; y: number }) =>
      Math.hypot(a.x - b.x, a.y - b.y);
    expect(gap(first.position, state.leader.position)).toBeCloseTo(50, 6);
    expect(gap(second.position, first.position)).toBeLessThanOrEqual(50 + 1e-9);
  });

  it('puts the chosen communication organ into the species, unlocked', () => {
    const run = inP2();
    expect(dispatch(run, { type: 'p2.setCommunication', communication: 'telepathic' })).toEqual({
      ok: true,
    });
    expect(run.state.species.axes.communication).toEqual({ value: 'telepathic', locked: false });
  });

  it('is ready to depart with a group of three and an organ', () => {
    const run = inP2(7);
    expect(snapshot(run).departure).toMatchObject({
      ready: false,
      reason: 'p2.departure.groupSize',
    });
    gatherGroup(run, 3);
    expect(snapshot(run).departure).toMatchObject({
      ready: false,
      reason: 'p2.departure.communication',
    });
    dispatch(run, { type: 'p2.setCommunication', communication: 'acoustic' });
    expect(snapshot(run).departure).toEqual({
      ready: true,
      basePoints: { ascensionPath: 2, values: 2 },
    });
  });

  it('survives JSON → back unchanged', () => {
    const run = inP2(3);
    dispatch(run, { type: 'p2.setThrust', thrust: 1 });
    dispatch(run, { type: 'p2.setTurn', turn: -1 });
    play(run, 3);
    gatherGroup(run, 3);
    play(run, 3);
    expect(run.state).toStrictEqual(JSON.parse(JSON.stringify(run.state)) as unknown);
    expect(runStateSchema.parse(run.state)).toStrictEqual(run.state);
  });
});
