import { describe, expect, it } from 'vitest';
import {
  createRunWorld,
  rivalPersonalitySchema,
  runWorldSchema,
  stream,
  streamSeed,
  verbSetSchema,
} from '../src/index';
import type { IdAllocator, RngStore } from '../src/index';
import { newRun } from './fixtures';

function counter(): IdAllocator {
  let id = 1;
  return { next: () => id++ };
}

const world = (seed: number) => createRunWorld(seed, { rivalCount: 3 }, {} as RngStore, counter());

describe('run world (AD-9)', () => {
  it('is equal for the same seed, with rivals and exactly one antagonist', () => {
    const a = world(1234);
    expect(a).toEqual(world(1234));
    expect(runWorldSchema.parse(a)).toEqual(a);
    expect(a.rivals).toHaveLength(3);
    expect(a.antagonist.id).toBeTypeOf('number');
    expect(new Set([...a.rivals.map((r) => r.id), a.antagonist.id]).size).toBe(4);
  });

  it('draws the antagonist verb set after the rivals, so their personalities stay', () => {
    const random = stream({}, 1234, 'run.world');
    const personalities = [1, 2, 3].map(() => random.pick(rivalPersonalitySchema.options));
    const verbSet = random.pick(verbSetSchema.options);
    const a = world(1234);
    expect(a.rivals.map((rival) => rival.personality)).toEqual(personalities);
    expect(a.antagonist.verbSet).toBe(verbSet);
    const verbSets = new Set(
      [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => world(seed).antagonist.verbSet),
    );
    expect(verbSets.size).toBeGreaterThan(1);
  });

  it('yields the same phase 1 map for the same seed', () => {
    const a = newRun(1234).state;
    const b = newRun(1234).state;
    expect(a).toEqual(b);
    expect(a.phase.state.map).toEqual(b.phase.state.map);
  });

  it('yields a different phase 1 map for a different seed', () => {
    const a = newRun(1234).state.phase.state;
    const b = newRun(4321).state.phase.state;
    expect(a.map.zones).not.toEqual(b.map.zones);
    expect(a.food).not.toEqual(b.food);
  });

  it('derives independent streams per key', () => {
    expect(streamSeed(7, 'p1.map')).not.toBe(streamSeed(7, 'p1.food'));
    expect(streamSeed(7, 'p1.map')).not.toBe(streamSeed(8, 'p1.map'));
    const state = newRun(7).state;
    expect(Object.keys(state.rng).sort()).toEqual(['p1.food', 'p1.map', 'run.world']);
  });

  it('assigns runtime ids from the counter', () => {
    const state = newRun(7).state;
    const ids = [
      ...state.runWorld.rivals.map((r) => r.id),
      state.runWorld.antagonist.id,
      state.phase.state.cell.id,
      ...state.phase.state.food.map((f) => f.id),
    ];
    expect(ids).toEqual(Array.from({ length: ids.length }, (_, i) => i + 1));
    expect(state.nextId).toBe(ids.length + 1);
  });
});
