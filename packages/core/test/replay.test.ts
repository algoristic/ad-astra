import { isDeepStrictEqual } from 'node:util';
import { describe, expect, it } from 'vitest';
import { dispatch, runStateSchema, tick } from '../src/index';
import type { CommandLogEntry, Run } from '../src/index';
import { newRun, p4aStateOf, prepareNext, toP2, toP3, toP4a, winP4a } from './fixtures';

function journey(seed: number, check?: (run: Run) => void): Run {
  const run: Run = newRun(seed);
  check?.(run);
  toP2(run, check);
  toP3(run, check);
  toP4a(run, check);
  winP4a(run, check);
  return run;
}

/** Plays the player commands of a log with the seed until `endTick`; AI commands come by themselves. */
function replay(seed: number, log: readonly CommandLogEntry[], endTick: number): Run {
  const run: Run = newRun(seed);
  let next = 0;
  while (run.state.tick < endTick || next < log.length) {
    for (let entry = log[next]; entry && entry.tick === run.state.tick; entry = log[next]) {
      if (entry.command.type === 'run.depart') prepareNext(run);
      dispatch(run, entry.command);
      next += 1;
    }
    if (run.state.tick < endTick) tick(run);
    else break;
  }
  return run;
}

describe('a run from phase 1 to the win in phase 4a', () => {
  const original = journey(11);
  const playerLog = original.state.commandLog.filter((entry) => entry.issuer === 'player');

  it('stays JSON-equal after every step', () => {
    let broken: number | null = null;
    let steps = 0;
    const run = journey(11, (r) => {
      steps += 1;
      // The append-only command log is checked once at the end; per step the rest of the state.
      const state = { ...r.state, commandLog: [] };
      const back: unknown = JSON.parse(JSON.stringify(state));
      if (broken === null && !isDeepStrictEqual(state, back)) broken = r.state.tick;
    });
    expect(broken).toBeNull();
    expect(run.state).toStrictEqual(JSON.parse(JSON.stringify(run.state)) as unknown);
    expect(p4aStateOf(run).outcome).toBe('won');
    expect(runStateSchema.parse(run.state)).toStrictEqual(run.state);
    expect(steps).toBeGreaterThan(20000);
  }, 30_000);

  it('replays the player commands with the seed to the same end state and combat (AD-3, AC6)', () => {
    const issuers = new Set(original.state.commandLog.map((entry) => entry.issuer));
    expect(issuers).toEqual(new Set(['player', 'rival', 'antagonist']));
    expect(p4aStateOf(original).combats.length).toBeGreaterThan(0);
    const again = replay(11, playerLog, original.state.tick);
    expect(again.state).toStrictEqual(original.state);
    expect(p4aStateOf(again).combats).toStrictEqual(p4aStateOf(original).combats);
  });

  it('a deliberately changed command leads to another end state', () => {
    const index = playerLog.findIndex((entry) => entry.command.type === 'p4a.moveFleet');
    const entry = playerLog[index];
    if (!entry || entry.command.type !== 'p4a.moveFleet') throw new Error('no fleet move');
    const changed = [...playerLog];
    changed[index] = { ...entry, command: { ...entry.command, ships: entry.command.ships - 3 } };
    const other = replay(11, changed, original.state.tick);
    expect(other.state).not.toStrictEqual(original.state);
    expect(p4aStateOf(other).combats).not.toStrictEqual(p4aStateOf(original).combats);
  });
});
