import { describe, expect, it } from 'vitest';
import { chronicleEntrySchema, recordDeparture, textKeySchema } from '../src/index';
import type { ChronicleEntry, Run } from '../src/index';
import { newRun, toP2, toP3, toP4a, winP4a } from './fixtures';

const CATEGORIES = [
  'body',
  'axis',
  'inclinations',
  'values',
  'ascensionPath',
  'verbSetFactors',
  'worldMovesOn',
];

/** A grey run through all four phases to the MVP win (R12). */
function wonRun(seed = 11): Run {
  const run: Run = newRun(seed);
  toP2(run);
  toP3(run);
  toP4a(run);
  winP4a(run);
  return run;
}

const ofCategory = (entries: readonly ChronicleEntry[], category: string) =>
  entries.filter((entry) => entry.category === category);

describe('chronicle entries (R12, AC7)', () => {
  it('a run through all four phases has entries of every category, each with a source', () => {
    const { chronicle } = wonRun().state.species;
    for (const category of CATEGORIES) {
      expect(ofCategory(chronicle, category).length, category).toBeGreaterThan(0);
    }
    for (const entry of chronicle) {
      expect(chronicleEntrySchema.parse(entry)).toStrictEqual(entry);
      expect(textKeySchema.safeParse(entry.key).success).toBe(true);
      expect(entry.source.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('records the three locked axes and the points of every departure', () => {
    const { chronicle } = wonRun().state.species;
    expect(ofCategory(chronicle, 'axis').map((entry) => [entry.phase, entry.params])).toEqual([
      ['p1', { axis: 'bodyPlan', value: 'segmented' }],
      ['p2', { axis: 'communication', value: 'acoustic' }],
      ['p3', { axis: 'values', value: 'military' }],
    ]);
    expect(ofCategory(chronicle, 'values').map((entry) => entry.params)).toEqual([
      { militaryBase: 0, militaryInclination: 0, economyBase: 0, economyInclination: 0 },
      { militaryBase: 1, militaryInclination: 0, economyBase: 1, economyInclination: 0 },
      { militaryBase: 3, militaryInclination: 0, economyBase: 2, economyInclination: 0 },
    ]);
    expect(ofCategory(chronicle, 'ascensionPath').map((entry) => entry.params)).toEqual([
      { biologyBase: 1, biologyInclination: 0, ingenuityBase: 1, ingenuityInclination: 0 },
      { biologyBase: 3, biologyInclination: 0, ingenuityBase: 1, ingenuityInclination: 0 },
      { biologyBase: 3, biologyInclination: 0, ingenuityBase: 1, ingenuityInclination: 0 },
    ]);
    expect(ofCategory(chronicle, 'axis').map((entry) => entry.source)).toEqual([
      { kind: 'departure', id: 'p1-p2' },
      { kind: 'departure', id: 'p2-p3' },
      { kind: 'departure', id: 'p3-p4a' },
    ]);
  });

  it('records the body as part:level with its complexity', () => {
    const [body] = ofCategory(wonRun().state.species.chronicle, 'body');
    expect(body?.params).toEqual({ parts: 'flagellum:2,mouth-filter:1', complexity: 3 });
  });

  it('exit 3→4a records the verb-set factors and the time spent in phase 3', () => {
    const run = wonRun();
    const { chronicle } = run.state.species;
    expect(ofCategory(chronicle, 'verbSetFactors')).toEqual([
      {
        phase: 'p3',
        category: 'verbSetFactors',
        key: 'chronicle.verbSetFactors',
        params: {
          communication: 'acoustic',
          valuesFocus: 'military',
          bioforms: 'false',
          verbSet: 'base',
        },
        source: { kind: 'departure', id: 'p3-p4a' },
      },
    ]);
    const [world] = ofCategory(chronicle, 'worldMovesOn');
    expect(world?.source).toEqual({ kind: 'worldMovesOn', id: 'p3-dwell-time' });
    expect(world?.params['seconds']).toBeGreaterThan(150);
  });

  it('recordDeparture appends entries and changes nothing else', () => {
    const run: Run = newRun();
    const species = structuredClone(run.state.species);
    recordDeparture(species, 'p1');
    expect(species.chronicle).toHaveLength(5);
    expect({ ...species, chronicle: [] }).toStrictEqual(run.state.species);
  });
});
