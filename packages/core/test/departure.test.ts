import { describe, expect, it } from 'vitest';
import {
  COMMAND_TYPES,
  dispatch,
  prepareDeparture,
  setBodyPlan,
  setCommunication,
  snapshot,
  tick,
} from '../src/index';
import type { Run } from '../src/index';
import { p2Module } from '../src/p2';
import { p3Module } from '../src/p3';
import { p4aModule } from '../src/p4a';
import {
  appearance,
  conquer,
  newRun,
  p2Content,
  p3Content,
  p3ContentCity,
  p4aContent,
  prepareNext,
  readyP1,
  toP2,
  toP3,
} from './fixtures';

const depart = (ascensionPath = { biology: 2, ingenuity: 0 }, values?: object) => ({
  type: 'run.depart',
  choices: values ? { ascensionPath, values } : { ascensionPath },
});

const rejected = (run: Run, command: unknown, reason: string) => {
  const before = structuredClone(run.state);
  const phase = run.phase;
  expect(dispatch(run, command)).toMatchObject({ ok: false, reason });
  expect(run.state).toStrictEqual(before);
  expect(run.phase).toBe(phase);
};

describe('departure condition of phase 1 (R2)', () => {
  it('is refused with the reason of the phase before the condition holds', () => {
    const run: Run = newRun();
    prepareNext(run);
    rejected(run, depart(), 'p1.departure.complexity');
    expect(snapshot(run).departure).toEqual({
      ready: false,
      reason: 'p1.departure.complexity',
      params: { required: 3, current: 2 },
    });
    dispatch(run, { type: 'editor.addPart', partId: 'flagellum', appearance });
    rejected(run, depart(), 'p1.departure.bodyPlan');
  });

  it('is ready with complexity and a body plan, and the phase runs on', () => {
    const run: Run = newRun();
    readyP1(run);
    expect(snapshot(run).departure).toEqual({
      ready: true,
      basePoints: { ascensionPath: 2, values: 0 },
    });
    expect(snapshot(run).phaseId).toBe('p1');
  });

  it('is refused while the next phase is not prepared', () => {
    const run: Run = newRun();
    readyP1(run);
    rejected(run, depart(), 'run.departure.notPrepared');
  });

  it.each([
    ['too few', { biology: 1, ingenuity: 0 }, undefined],
    ['too many', { biology: 2, ingenuity: 1 }, undefined],
    ['negative', { biology: 3, ingenuity: -1 }, undefined],
    ['values at 1→2', { biology: 2, ingenuity: 0 }, { military: 1, economy: 0 }],
  ])('is refused with wrongly distributed points (%s)', (_, ascensionPath, values) => {
    const run: Run = newRun();
    readyP1(run);
    prepareNext(run);
    rejected(run, depart(ascensionPath, values), 'run.departure.points');
  });
});

describe('departure 1→2 (R4)', () => {
  it('locks the body plan, credits the points and enters phase 2 with the same body', () => {
    const run: Run = newRun();
    readyP1(run);
    prepareNext(run);
    const body = structuredClone(run.state.species.body);
    expect(dispatch(run, depart({ biology: 1, ingenuity: 1 }))).toEqual({ ok: true });
    const { species } = run.state;
    expect(species.axes.bodyPlan).toEqual({ value: 'segmented', locked: true });
    expect(species.pointPools.ascensionPath.biology.basePoints).toBe(1);
    expect(species.pointPools.ascensionPath.ingenuity.basePoints).toBe(1);
    expect(species.body).toStrictEqual(body);
    expect(run.state.phase.id).toBe('p2');
    expect(run.phase.id).toBe('p2');
    expect(run.next).toBeNull();
    expect(snapshot(run).phaseId).toBe('p2');
    expect(run.state.commandLog.at(-1)).toMatchObject({
      issuer: 'player',
      command: depart({ biology: 1, ingenuity: 1 }),
    });
  });

  it('keeps the body plan locked: the editor is closed, the species rule refuses', () => {
    const run: Run = newRun();
    toP2(run);
    rejected(run, { type: 'editor.setBodyPlan', bodyPlan: 'vertebrate' }, 'command.wrongPhase');
    const species = structuredClone(run.state.species);
    expect(setBodyPlan(species, 'vertebrate')).toEqual({
      ok: false,
      reason: 'editor.bodyPlan.locked',
    });
    expect(species).toStrictEqual(run.state.species);
  });

  it('refuses commands of phase 1 after the departure', () => {
    const run: Run = newRun();
    toP2(run);
    rejected(run, { type: 'p1.setThrust', thrust: 1 }, 'command.wrongPhase');
  });
});

describe('departure 2→3 (R4, R6)', () => {
  it('locks the communication and credits ascension path and values points', () => {
    const run: Run = newRun();
    toP2(run);
    toP3(run);
    const { species } = run.state;
    expect(species.axes.communication).toEqual({ value: 'acoustic', locked: true });
    expect(species.axes.bodyPlan).toEqual({ value: 'segmented', locked: true });
    expect(species.pointPools.ascensionPath.biology.basePoints).toBe(3);
    expect(species.pointPools.values.military.basePoints).toBe(1);
    expect(species.pointPools.values.economy.basePoints).toBe(1);
    expect(run.state.phase.id).toBe('p3');
  });

  it('keeps the communication locked: phase 2 is over, the species rule refuses', () => {
    const run: Run = newRun();
    toP2(run);
    toP3(run);
    rejected(
      run,
      { type: 'p2.setCommunication', communication: 'telepathic' },
      'command.wrongPhase',
    );
    const species = structuredClone(run.state.species);
    expect(setCommunication(species, 'telepathic')).toEqual({
      ok: false,
      reason: 'p2.communication.locked',
    });
  });

  it('needs values points at 2→3', () => {
    const run: Run = newRun();
    toP2(run);
    const state = run.state.phase.state;
    if (!('animals' in state)) throw new Error('not in phase 2');
    dispatch(run, { type: 'p2.setCommunication', communication: 'telepathic' });
    // Two animals join at once: they stand within the join radius of the leader.
    for (const animal of state.animals.slice(0, 2)) animal.position = { ...state.leader.position };
    tick(run);
    prepareNext(run);
    rejected(run, depart({ biology: 2, ingenuity: 0 }), 'run.departure.points');
    rejected(
      run,
      depart({ biology: 2, ingenuity: 0 }, { military: 3, economy: 0 }),
      'run.departure.points',
    );
    expect(
      dispatch(run, depart({ biology: 0, ingenuity: 2 }, { military: 0, economy: 2 })),
    ).toEqual({ ok: true });
  });
});

describe('prepareDeparture', () => {
  it('throws for a module that does not follow the active phase', () => {
    const run: Run = newRun();
    expect(() => prepareDeparture(run, p3Module, p3Content)).toThrow();
    prepareDeparture(run, p2Module, p2Content);
    expect(run.next?.id).toBe('p2');
  });
});

describe('command names', () => {
  it('cover run, phase 2, phase 3 and phase 4a with <area>.<verb>', () => {
    for (const type of [
      'run.depart',
      'p2.setThrust',
      'p2.setCommunication',
      'p3.moveUnits',
      'p3.ageUp',
      'p4a.buildShip',
      'p4a.moveFleet',
      'p4a.invade',
    ]) {
      expect(COMMAND_TYPES).toContain(type);
    }
    for (const type of COMMAND_TYPES) {
      expect(type).toMatch(/^(p1|p2|p3|p4a|run|editor)\.[a-z][A-Za-z]*$/);
    }
  });
});

describe('departure 3→4a (R3, R4)', () => {
  const inP3 = (p3 = p3Content) => {
    const run: Run = newRun(11);
    toP2(run);
    toP3(run, undefined, p3);
    return run;
  };
  const depart34 = (valuesChoice?: 'military' | 'economy') => ({
    type: 'run.depart',
    choices: {
      ascensionPath: { biology: 0, ingenuity: 0 },
      ...(valuesChoice ? { valuesChoice } : {}),
    },
  });
  /** Two age-ups to the city with a 4:4 values tie. */
  const tiedInCity = () => {
    const run = inP3(p3ContentCity);
    conquer(run);
    expect(dispatch(run, { type: 'p3.ageUp', values: { military: 2, economy: 1 } }).ok).toBe(true);
    expect(dispatch(run, { type: 'p3.ageUp', values: { military: 1, economy: 2 } }).ok).toBe(true);
    prepareNext(run);
    return run;
  };

  it('is refused before the rival is taken over and before the last age', () => {
    const run = inP3();
    prepareNext(run);
    rejected(run, depart34(), 'p3.departure.takeover');
    conquer(run);
    expect(snapshot(run).departure).toEqual({
      ready: false,
      reason: 'p3.departure.age',
      params: { age: 'village' },
    });
    rejected(run, depart34(), 'p3.departure.age');
  });

  it('locks the values at their focus without a question and enters phase 4a', () => {
    const run = inP3();
    conquer(run);
    dispatch(run, { type: 'p3.ageUp', values: { military: 0, economy: 3 } });
    expect(snapshot(run).departure).toEqual({
      ready: true,
      basePoints: { ascensionPath: 0, values: 0 },
      valuesTie: false,
    });
    prepareNext(run);
    rejected(run, depart34('military'), 'run.departure.valuesChoice');
    expect(dispatch(run, depart34())).toEqual({ ok: true });
    const { species } = run.state;
    expect(species.axes.values).toEqual({ value: 'economy', locked: true });
    expect(species.axes.communication).toEqual({ value: 'acoustic', locked: true });
    expect(species.axes.bodyPlan).toEqual({ value: 'segmented', locked: true });
    expect(species.verbSet).toBe('base');
    expect(run.state.phase.id).toBe('p4a');
    expect(run.phase.id).toBe('p4a');
    expect(run.next).toBeNull();
  });

  it('asks for the values on a tie and locks the choice', () => {
    const run = tiedInCity();
    const status = snapshot(run).departure;
    expect(status.ready && status.valuesTie).toBe(true);
    rejected(run, depart34(), 'run.departure.valuesChoice');
    rejected(
      run,
      { type: 'run.depart', choices: { ascensionPath: { biology: 1, ingenuity: 0 } } },
      'run.departure.points',
    );
    expect(dispatch(run, depart34('economy'))).toEqual({ ok: true });
    expect(run.state.species.axes.values).toEqual({ value: 'economy', locked: true });
    expect(run.state.species.pointPools.values.military.basePoints).toBe(4);
    expect(run.state.species.pointPools.values.economy.basePoints).toBe(4);
  });

  it('refuses a values choice at the other departures', () => {
    const run: Run = newRun();
    readyP1(run);
    prepareNext(run);
    rejected(
      run,
      {
        type: 'run.depart',
        choices: { ascensionPath: { biology: 2, ingenuity: 0 }, valuesChoice: 'military' },
      },
      'run.departure.valuesChoice',
    );
  });

  it('prepareDeparture accepts phase 4a only after phase 3', () => {
    const run: Run = newRun();
    expect(() => prepareDeparture(run, p4aModule, p4aContent)).toThrow();
    toP2(run);
    toP3(run);
    prepareDeparture(run, p4aModule, p4aContent);
    expect(run.next?.id).toBe('p4a');
  });
});
