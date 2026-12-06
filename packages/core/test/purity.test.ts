import { describe, expect, it } from 'vitest';
import type { Run } from '../src/index';
import { p1Module } from '../src/p1';
import { p2Module } from '../src/p2';
import { p3Module } from '../src/p3';
import { deepFreeze, gatherGroup, newRun, play, readyP1, toP2, toP3 } from './fixtures';

/** AI and departure check read the state and never change it (AD-3, AD-8). */
describe('pure reads of a phase', () => {
  it('departure of phase 1 changes neither state nor species', () => {
    const run: Run = newRun();
    readyP1(run);
    const state = deepFreeze(structuredClone(run.state.phase.state));
    const species = deepFreeze(structuredClone(run.state.species));
    if (run.phase.id !== 'p1') throw new Error('not in phase 1');
    expect(p1Module.departure(state as never, species, run.phase.rules).ready).toBe(true);
  });

  it('departure of phase 2 changes neither state nor species', () => {
    const run: Run = newRun();
    toP2(run);
    gatherGroup(run, 3);
    const state = deepFreeze(structuredClone(run.state.phase.state));
    const species = deepFreeze(structuredClone(run.state.species));
    if (run.phase.id !== 'p2') throw new Error('not in phase 2');
    expect(p2Module.departure(state as never, species, run.phase.rules).ready).toBe(false);
  });

  it('departure and AI of phase 3 change neither state nor species', () => {
    const run: Run = newRun();
    toP2(run);
    toP3(run);
    play(run, 120);
    const state = deepFreeze(structuredClone(run.state.phase.state));
    const species = deepFreeze(structuredClone(run.state.species));
    if (run.phase.id !== 'p3') throw new Error('not in phase 3');
    expect(p3Module.departure(state as never, species, run.phase.rules).ready).toBe(false);
    expect(p3Module.ai(state as never, run.phase.rules, species)).toHaveLength(1);
  });
});
