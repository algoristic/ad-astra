import { uniformFloat64 } from 'pure-rand/distribution/uniformFloat64';
import { uniformInt } from 'pure-rand/distribution/uniformInt';
import { xoroshiro128plus, xoroshiro128plusFromState } from 'pure-rand/generator/xoroshiro128plus';
import { streamKeySchema } from '../schemas/run-state';
import type { RunState } from '../schemas/run-state';

/** Random streams in the state, keyed `<phaseId|run>.<subsystem>`, stored as plain numbers. */
export type RngStore = RunState['rng'];

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/** FNV-1a (32 bit) over the stream key. */
export function fnv1a(key: string): number {
  let hash = FNV_OFFSET;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  return hash >>> 0;
}

/** Seed of a stream: hash of its key XOR the run seed, so streams are independent (AD-9). */
export function streamSeed(seed: number, key: string): number {
  return (fnv1a(key) ^ seed) >>> 0;
}

function generator(rng: RngStore, seed: number, key: string) {
  const state = rng[key];
  if (state) return xoroshiro128plusFromState(state);
  if (!streamKeySchema.safeParse(key).success) throw new Error(`invalid stream key ${key}`);
  return xoroshiro128plus(streamSeed(seed, key) | 0);
}

/** A stream bound to the state; every draw writes the generator state back. */
export interface Stream {
  /** Uniform float in [0, 1). */
  float(): number;
  /** Uniform float in [min, max). */
  range(min: number, max: number): number;
  /** Uniform integer in [min, max]. */
  int(min: number, max: number): number;
  /** Uniformly chosen item of a non-empty list. */
  pick<T>(items: readonly T[]): T;
}

export function stream(rng: RngStore, seed: number, key: string): Stream {
  const draw = <T>(fn: (g: ReturnType<typeof generator>) => T): T => {
    const g = generator(rng, seed, key);
    const value = fn(g);
    rng[key] = [...g.getState()];
    return value;
  };
  const int = (min: number, max: number) => draw((g) => uniformInt(g, min, max));
  return {
    float: () => draw((g) => uniformFloat64(g)),
    range: (min, max) => draw((g) => min + uniformFloat64(g) * (max - min)),
    int,
    pick: (items) => {
      const item = items[int(0, items.length - 1)];
      if (item === undefined) throw new Error('pick from an empty list');
      return item;
    },
  };
}
