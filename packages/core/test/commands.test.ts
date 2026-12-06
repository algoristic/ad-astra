import { describe, expect, it } from 'vitest';
import { COMMAND_TYPES, dispatch, runStateSchema, snapshot, tick } from '../src/index';
import type { Run } from '../src/index';
import { appearance, newRun, ticks, viewOf } from './fixtures';

const unchanged = (run: Run, command: unknown, reason: string) => {
  const before = structuredClone(run.state);
  expect(dispatch(run, command)).toMatchObject({ ok: false, reason });
  expect(run.state).toStrictEqual(before);
};

describe('commands', () => {
  it('every registered type follows <area>.<verb> with a phase id, run or editor', () => {
    expect(COMMAND_TYPES.length).toBeGreaterThan(0);
    for (const type of COMMAND_TYPES) {
      expect(type).toMatch(/^(p1|p2|p3|p4a|run|editor)\.[a-z][A-Za-z]*$/);
    }
  });

  it('rejects commands of another phase', () => {
    const run = newRun();
    unchanged(run, { type: 'p3.trainUnit', unit: 'warrior' }, 'command.wrongPhase');
    unchanged(run, { type: 'p2.setThrust', thrust: 1 }, 'command.wrongPhase');
  });

  it('rejects schema-invalid commands', () => {
    const run = newRun();
    unchanged(run, { type: 'p1.setThrust', thrust: 2 }, 'command.invalid');
    unchanged(run, { type: 'p1.setTurn' }, 'command.invalid');
    unchanged(run, { type: 'p1.fly' }, 'command.invalid');
    unchanged(run, { type: 'p2x' }, 'command.invalid');
    unchanged(run, { type: 'editor.addPart', partId: 'Fin', appearance }, 'command.invalid');
    unchanged(run, null, 'command.invalid');
    unchanged(run, 'p1.setThrust', 'command.invalid');
    unchanged(run, { type: 42 }, 'command.invalid');
    unchanged(run, { type: 'p1.setSteerDirection', direction: 3.15 }, 'command.invalid');
    unchanged(run, { type: 'p1.setSteerDirection', direction: -3.15 }, 'command.invalid');
    unchanged(run, { type: 'p1.setSteerDirection' }, 'command.invalid');
  });

  it('logs accepted commands with their tick', () => {
    const run = newRun();
    ticks(run, 3, tick);
    dispatch(run, { type: 'p1.setThrust', thrust: 0.5, extra: 'dropped' });
    expect(run.state.commandLog).toEqual([
      { tick: 3, issuer: 'player', command: { type: 'p1.setThrust', thrust: 0.5 } },
    ]);
  });

  it('replays recorded commands with the seed to the same end state (AD-3)', () => {
    const original = newRun(99);
    const plan: [number, unknown][] = [
      [0, { type: 'p1.setThrust', thrust: 1 }],
      [20, { type: 'p1.setTurn', turn: -1 }],
      [90, { type: 'p1.setSteerDirection', direction: 2.1 }],
      [150, { type: 'editor.addPart', partId: 'fin', appearance }],
      [200, { type: 'p1.setSteerDirection', direction: null }],
    ];
    for (let t = 0; t < 300; t += 1) {
      for (const [at, command] of plan) if (at === t) dispatch(original, command);
      tick(original);
    }
    const replay = newRun(99);
    const log = original.state.commandLog.filter((entry) => entry.issuer === 'player');
    for (let t = 0; t < 300; t += 1) {
      for (const entry of log) if (entry.tick === t) dispatch(replay, entry.command);
      tick(replay);
    }
    expect(replay.state).toStrictEqual(original.state);
  });
});

describe('state is JSON only', () => {
  it('survives JSON → back unchanged after ticks and commands', () => {
    const run = newRun(5);
    const roundTrip = () =>
      expect(run.state).toStrictEqual(JSON.parse(JSON.stringify(run.state)) as unknown);
    roundTrip();
    dispatch(run, { type: 'p1.setThrust', thrust: 1 });
    dispatch(run, { type: 'p1.setTurn', turn: -1 });
    ticks(run, 600, tick);
    roundTrip();
    dispatch(run, { type: 'p1.setSteerDirection', direction: -2.36 });
    dispatch(run, { type: 'editor.addPart', partId: 'mouth-biter', appearance });
    dispatch(run, { type: 'editor.setBodyPlan', bodyPlan: 'segmented' });
    ticks(run, 600, tick);
    roundTrip();
    expect(runStateSchema.parse(run.state)).toStrictEqual(run.state);
  });
});

describe('snapshot', () => {
  it('is a read-only view of the state, not a copy', () => {
    const run = newRun();
    const view = viewOf(snapshot(run), 'p1');
    expect(view.p1.cell).toBe(run.state.phase.state.cell);
    expect(view.phaseId).toBe('p1');
    expect(view.p1.mapSize).toEqual({ width: 4000, height: 4000 });
    expect(view.p1.energyMax).toBe(100);
  });

  it('is typed deeply read-only', () => {
    const view = viewOf(snapshot(newRun()), 'p1');
    const write = () => {
      // @ts-expect-error the snapshot is read-only (AD-7)
      view.p1.cell.position.x = 1;
      // @ts-expect-error the snapshot is read-only (AD-7)
      view.species.body.parts.push(view.species.body.parts[0]);
      // @ts-expect-error the snapshot is read-only (AD-7)
      view.tick = 3;
    };
    expect(write).toBeTypeOf('function');
  });
});
