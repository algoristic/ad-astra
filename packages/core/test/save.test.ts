import { describe, expect, it } from 'vitest';
import { dispatch, parseSave, restoreRun, SAVE_FORMAT_VERSION, tick, toSave } from '../src/index';
import type { PhaseId, Run, Save } from '../src/index';
import { p1Module } from '../src/p1';
import { p2Module } from '../src/p2';
import { p3Module } from '../src/p3';
import { p4aModule } from '../src/p4a';
import {
  newRun,
  p1Content,
  p2Content,
  p3Content,
  p4aContent,
  p4aStateOf,
  parts,
  play,
  prepareNext,
  toP2,
  toP3,
  toP4a,
  winP4a,
} from './fixtures';
import type { StepCheck } from './fixtures';

/** A save taken during the journey and the length of the command log at that moment. */
interface Taken {
  readonly json: string;
  readonly logLength: number;
}

/** Steps (commands and ticks) into a phase after which the save of that phase is taken. */
const SAVE_AFTER_STEPS = 100;

/** A run from phase 1 to the win in 4a, with some swimming in phase 1 so it lasts some ticks. */
function journey(seed: number, check: StepCheck): Run {
  const run: Run = newRun(seed);
  const thrust = dispatch(run, { type: 'p1.setThrust', thrust: 1 });
  if (!thrust.ok) throw new Error('thrust rejected');
  check(run);
  play(run, 3, check);
  toP2(run, check);
  toP3(run, check);
  toP4a(run, check);
  winP4a(run, check);
  return run;
}

function take(run: Run): Taken {
  return { json: JSON.stringify(toSave(run)), logLength: run.state.commandLog.length };
}

/**
 * Takes a save in each phase after `SAVE_AFTER_STEPS` steps; in phase 3 instead right after the
 * age-up, between it and the departure in the same tick.
 */
function journeyWithSaves(seed: number): { run: Run; saves: Map<PhaseId, Taken> } {
  const saves = new Map<PhaseId, Taken>();
  const steps = new Map<PhaseId, number>();
  const run = journey(seed, (r) => {
    const phase = r.state.phase.id;
    const count = (steps.get(phase) ?? 0) + 1;
    steps.set(phase, count);
    if (saves.has(phase)) return;
    const last = r.state.commandLog.at(-1);
    const ageUp = last?.issuer === 'player' && last.command.type === 'p3.ageUp';
    if (phase === 'p3' ? ageUp : count >= SAVE_AFTER_STEPS) saves.set(phase, take(r));
  });
  return { run, saves };
}

/** Restores a checked save with the module and content of its phase. */
function restore(save: Save): Run {
  switch (save.state.phase.id) {
    case 'p1':
      return restoreRun({ save, parts, phase: { module: p1Module, content: p1Content } });
    case 'p2':
      return restoreRun({ save, parts, phase: { module: p2Module, content: p2Content } });
    case 'p3':
      return restoreRun({ save, parts, phase: { module: p3Module, content: p3Content } });
    case 'p4a':
      return restoreRun({ save, parts, phase: { module: p4aModule, content: p4aContent } });
  }
}

/** Plays the later player commands of `log` on `run` until `endTick`; AI commands come by themselves. */
function continueWith(run: Run, log: Run['state']['commandLog'], endTick: number): void {
  const later = log.filter((entry) => entry.issuer === 'player');
  let next = 0;
  for (;;) {
    for (let entry = later[next]; entry && entry.tick === run.state.tick; entry = later[next]) {
      if (entry.command.type === 'run.depart') prepareNext(run);
      const result = dispatch(run, entry.command);
      if (!result.ok) throw new Error(`${entry.command.type} rejected: ${result.reason}`);
      next += 1;
    }
    if (run.state.tick >= endTick) break;
    tick(run);
  }
  expect(next).toBe(later.length);
}

describe('a save written and loaded (AD-6, Req 1)', () => {
  const { run: original, saves } = journeyWithSaves(11);
  const endTick = original.state.tick;

  it('was taken in every phase, in phase 3 between two commands of one tick', () => {
    expect([...saves.keys()]).toEqual(['p1', 'p2', 'p3', 'p4a']);
    const p3 = saves.get('p3');
    const p3Log = original.state.commandLog.slice(p3?.logLength);
    expect(p3Log[0]?.command.type).toBe('run.depart');
    expect(p4aStateOf(original).outcome).toBe('won');
  });

  it.each(['p1', 'p2', 'p3', 'p4a'] as const)(
    'in %s gives the same state and runs on like the uninterrupted run',
    (phase) => {
      const taken = saves.get(phase);
      if (!taken) throw new Error(`no save in ${phase}`);
      const save = parseSave(JSON.parse(taken.json));
      if (!save) throw new Error('save rejected');
      expect(save.state).toStrictEqual(JSON.parse(taken.json).state);

      const run = restore(save);
      expect(run.phase.id).toBe(phase);
      expect(run.next).toBeNull();
      expect(JSON.stringify(toSave(run))).toBe(taken.json);

      continueWith(run, original.state.commandLog.slice(taken.logLength), endTick);
      expect(run.state).toStrictEqual(original.state);
      expect(p4aStateOf(run).combats).toStrictEqual(p4aStateOf(original).combats);
    },
  );
});

describe('parseSave', () => {
  const save = toSave(newRun(7));
  const json = (): Record<string, unknown> =>
    JSON.parse(JSON.stringify(save)) as Record<string, unknown>;

  it('accepts a save of the current format', () => {
    expect(save.formatVersion).toBe(SAVE_FORMAT_VERSION);
    expect(parseSave(json())).toStrictEqual(save);
  });

  it('discards another format version', () => {
    expect(parseSave({ ...json(), formatVersion: SAVE_FORMAT_VERSION + 1 })).toBeNull();
  });

  it('discards a save with a missing field', () => {
    const value = json();
    const state = { ...(value['state'] as Record<string, unknown>) };
    delete state['species'];
    expect(parseSave({ ...value, state })).toBeNull();
    expect(parseSave({ formatVersion: SAVE_FORMAT_VERSION })).toBeNull();
  });

  it('discards a field of the wrong type', () => {
    const value = json();
    const state = { ...(value['state'] as Record<string, unknown>), tick: 'zehn' };
    expect(parseSave({ ...value, state })).toBeNull();
  });

  it('discards what is no JSON object', () => {
    expect(parseSave(null)).toBeNull();
    expect(parseSave(undefined)).toBeNull();
    expect(parseSave('save')).toBeNull();
    expect(parseSave([save])).toBeNull();
  });
});

describe('restoreRun', () => {
  it('throws for a module that is not the saved phase', () => {
    const save = toSave(newRun(7));
    expect(() =>
      restoreRun({ save, parts, phase: { module: p2Module, content: p2Content } }),
    ).toThrow(/p1/);
  });

  it('does not share the state with the save', () => {
    const save = toSave(newRun(7));
    const run = restoreRun({ save, parts, phase: { module: p1Module, content: p1Content } });
    tick(run);
    expect(save.state.tick).toBe(0);
    expect(run.state.tick).toBe(1);
  });
});
