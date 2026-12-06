import { isDeepStrictEqual } from 'node:util';
import { describe, expect, it } from 'vitest';
import {
  dispatch,
  p1P2CarryoverSchema,
  p2P3CarryoverSchema,
  p3P4aCarryoverSchema,
  runStateSchema,
  tick,
} from '../src/index';
import type { P1State, P2State, P3State, Run } from '../src/index';
import { p1Module } from '../src/p1';
import { p2Module } from '../src/p2';
import { p3Module } from '../src/p3';
import { p4aModule } from '../src/p4a';
import {
  conquer,
  deepFreeze,
  gatherGroup,
  newRun,
  p2Content,
  p3Content,
  p4aContent,
  prepareNext,
  readyP1,
  toP2,
  toP3,
} from './fixtures';

const choices12 = { ascensionPath: { biology: 2, ingenuity: 0 } };
const choices23 = {
  ascensionPath: { biology: 1, ingenuity: 1 },
  values: { military: 2, economy: 0 },
};

function counter() {
  let id = 1000;
  return { next: () => id++ };
}

const ctxOf = (run: Run) => ({
  random: () => {
    throw new Error('enter of this test draws no random numbers');
  },
  ids: counter(),
  species: run.state.species,
});

describe('transition 1→2 (AD-8)', () => {
  it('exit locks the body plan, credits the points and does not change its inputs', () => {
    const run: Run = newRun();
    readyP1(run);
    const species = deepFreeze(structuredClone(run.state.species));
    const runWorld = deepFreeze(structuredClone(run.state.runWorld));
    const state = deepFreeze(structuredClone(run.state.phase.state as P1State));
    const out = p1Module.exit({
      species,
      runWorld,
      state,
      choices: deepFreeze({ ...choices12 }),
      rules: run.phase.rules as never,
    });
    expect(out.species).not.toBe(species);
    expect(out.species.axes.bodyPlan).toEqual({ value: 'segmented', locked: true });
    expect(out.species.pointPools.ascensionPath.biology.basePoints).toBe(2);
    expect(out.species.body).toStrictEqual(species.body);
    expect(out.runWorld).toStrictEqual(runWorld);
    expect(p1P2CarryoverSchema.parse(out.carryover)).toEqual({ bonusPartLevels: 0 });
    expect(species.axes.bodyPlan.locked).toBe(false);
  });

  it('enter of phase 2 takes the carryover from exit and does not change its inputs', () => {
    const run: Run = newRun();
    readyP1(run);
    const out = p1Module.exit({
      species: run.state.species,
      runWorld: run.state.runWorld,
      state: run.state.phase.state as P1State,
      choices: choices12,
      rules: run.phase.rules as never,
    });
    const carryover = deepFreeze({ ...out.carryover, bonusPartLevels: 2 });
    const species = deepFreeze(out.species);
    const runWorld = deepFreeze(out.runWorld);
    const rules = p2Module.createRules(p2Content);
    const state = p2Module.enter(
      { species, runWorld, carryover, rules },
      { ...ctxOf(run), random: (key) => fakeStream(key) },
    );
    expect(state.bonusPartLevels).toBe(2);
  });
});

describe('transition 2→3 (AD-8)', () => {
  it('exit locks the communication, hands over the group as gatherers, inputs unchanged', () => {
    const run: Run = newRun();
    toP2(run);
    gatherGroup(run, 3);
    dispatch(run, { type: 'p2.setCommunication', communication: 'telepathic' });
    const species = deepFreeze(structuredClone(run.state.species));
    const runWorld = deepFreeze(structuredClone(run.state.runWorld));
    const state = deepFreeze(structuredClone(run.state.phase.state as P2State));
    const out = p2Module.exit({
      species,
      runWorld,
      state,
      choices: deepFreeze(structuredClone(choices23)),
      rules: run.phase.rules as never,
    });
    expect(out.species.axes.communication).toEqual({ value: 'telepathic', locked: true });
    expect(out.species.pointPools.values.military.basePoints).toBe(2);
    expect(out.species.pointPools.ascensionPath.ingenuity.basePoints).toBe(1 + 1);
    expect(p2P3CarryoverSchema.parse(out.carryover)).toEqual({ gatherers: 3 });
    expect(species.axes.communication.locked).toBe(false);
  });

  it('enter of phase 3 takes the carryover from exit and does not change its inputs', () => {
    const run: Run = newRun();
    toP2(run);
    gatherGroup(run, 3);
    dispatch(run, { type: 'p2.setCommunication', communication: 'acoustic' });
    const out = p2Module.exit({
      species: run.state.species,
      runWorld: run.state.runWorld,
      state: run.state.phase.state as P2State,
      choices: choices23,
      rules: run.phase.rules as never,
    });
    const input = deepFreeze({
      species: out.species,
      runWorld: out.runWorld,
      carryover: out.carryover,
      rules: p3Module.createRules(p3Content),
    });
    const state = p3Module.enter(input, { ...ctxOf(run), random: (key) => fakeStream(key) });
    expect(state.gatherers).toBe(out.carryover.gatherers);
    expect(state.rival.rivalId).toBe(out.runWorld.rivals[0]?.id);
  });

  it('through run.depart: the state of phase 3 holds the carryover of phase 2', () => {
    const run: Run = newRun();
    toP2(run);
    toP3(run);
    expect(run.state.phase.id).toBe('p3');
    if (run.state.phase.id !== 'p3') return;
    expect(run.state.phase.state.gatherers).toBe(3);
  });
});

describe('transition 3→4a (AD-8)', () => {
  const readyP3 = () => {
    const run: Run = newRun(11);
    toP2(run);
    toP3(run);
    conquer(run);
    dispatch(run, { type: 'p3.ageUp', values: { military: 0, economy: 3 } });
    return run;
  };

  it('exit locks the values at their focus, assigns the verb set, inputs unchanged', () => {
    const run = readyP3();
    const species = deepFreeze(structuredClone(run.state.species));
    const runWorld = deepFreeze(structuredClone(run.state.runWorld));
    const state = deepFreeze(structuredClone(run.state.phase.state as P3State));
    const out = p3Module.exit({
      species,
      runWorld,
      state,
      choices: deepFreeze({ ascensionPath: { biology: 0, ingenuity: 0 } }),
      rules: run.phase.rules as never,
    });
    expect(out.species.axes.values).toEqual({ value: 'economy', locked: true });
    expect(out.species.verbSet).toBe('base');
    expect(out.species.chronicle.map((entry) => entry.category)).toEqual([
      ...species.chronicle.map((entry) => entry.category),
      'verbSetFactors',
      'worldMovesOn',
    ]);
    expect(out.runWorld).toStrictEqual(runWorld);
    expect(p3P4aCarryoverSchema.parse(out.carryover)).toEqual({ material: 0 });
    expect(species.axes.values).toEqual({ value: null, locked: false });
    expect(species.verbSet).toBeNull();
  });

  it('exit takes the values choice on a tie', () => {
    const run = readyP3();
    const species = structuredClone(run.state.species);
    species.pointPools.values.military.inclinationPoints = 3;
    const out = p3Module.exit({
      species,
      runWorld: run.state.runWorld,
      state: run.state.phase.state as P3State,
      choices: { ascensionPath: { biology: 0, ingenuity: 0 }, valuesChoice: 'military' },
      rules: run.phase.rules as never,
    });
    expect(out.species.axes.values.value).toBe('military');
  });

  it('enter of phase 4a takes the carryover from exit and does not change its inputs', () => {
    const run = readyP3();
    const out = p3Module.exit({
      species: run.state.species,
      runWorld: run.state.runWorld,
      state: run.state.phase.state as P3State,
      choices: { ascensionPath: { biology: 0, ingenuity: 0 } },
      rules: run.phase.rules as never,
    });
    const input = deepFreeze({
      species: out.species,
      runWorld: out.runWorld,
      carryover: { material: 40 },
      rules: p4aModule.createRules(p4aContent),
    });
    const state = p4aModule.enter(input, ctxOf(run));
    expect(state.economy.player.material).toBe(p4aContent.material.start + 40);
    expect(state.economy.antagonist.material).toBe(p4aContent.material.start);
    expect(state.antagonistId).toBe(out.runWorld.antagonist.id);
  });
});

describe('a run from phase 1 to the conquest', () => {
  const journey = (seed: number, check?: (run: Run) => void) => {
    const run: Run = newRun(seed);
    check?.(run);
    toP2(run, check);
    toP3(run, check);
    conquer(run, check);
    return run;
  };

  it('stays JSON-equal after every step', () => {
    let steps = 0;
    let broken: number | null = null;
    const run = journey(11, (r) => {
      steps += 1;
      // Object.is semantics as in toStrictEqual (−0 ≠ 0). The append-only command log grows with
      // every step, so it is checked once at the end; per step the rest of the state.
      const state = { ...r.state, commandLog: [] };
      const back: unknown = JSON.parse(JSON.stringify(state));
      if (broken === null && !isDeepStrictEqual(state, back)) broken = r.state.tick;
    });
    expect(broken).toBeNull();
    expect(run.state).toStrictEqual(JSON.parse(JSON.stringify(run.state)) as unknown);
    expect(runStateSchema.parse(run.state)).toStrictEqual(run.state);
    expect(steps).toBeGreaterThan(9000);
  }, 30_000);

  it('replays the player commands with the seed to the same end state (AD-3)', () => {
    const original = journey(11);
    const log = original.state.commandLog.filter((entry) => entry.issuer === 'player');
    expect(original.state.commandLog.some((entry) => entry.issuer === 'rival')).toBe(true);
    const replay: Run = newRun(11);
    let next = 0;
    while (replay.state.tick < original.state.tick || next < log.length) {
      for (let entry = log[next]; entry && entry.tick === replay.state.tick; entry = log[next]) {
        if (entry.command.type === 'run.depart') prepareNext(replay);
        expect(dispatch(replay, entry.command)).toEqual({ ok: true });
        next += 1;
      }
      if (replay.state.tick < original.state.tick) tick(replay);
      else break;
    }
    expect(next).toBe(log.length);
    expect(replay.state).toStrictEqual(original.state);
  });
});

function fakeStream(key: string) {
  let n = key.length;
  const float = () => {
    n = (n * 9301 + 49297) % 233280;
    return n / 233280;
  };
  return {
    float,
    range: (min: number, max: number) => min + float() * (max - min),
    int: (min: number, max: number) => min + Math.floor(float() * (max - min + 1)),
    pick: <T>(items: readonly T[]) => {
      const item = items[Math.floor(float() * items.length)];
      if (item === undefined) throw new Error('empty');
      return item;
    },
  };
}
