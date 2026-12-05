import { describe, expect, it } from 'vitest';
import { complexity, dispatch, effectiveValue } from '../src/index';
import { appearance, newRun } from './fixtures';

describe('editor stub', () => {
  it('raises the level of an existing part and replaces its appearance', () => {
    const run = newRun();
    expect(dispatch(run, { type: 'editor.addPart', partId: 'flagellum', appearance })).toEqual({
      ok: true,
    });
    const flagellum = run.state.species.body.parts.find((p) => p.partId === 'flagellum');
    expect(flagellum).toMatchObject({ partType: 'flagellum', level: 2, appearance });
    expect(complexity(run.state.species)).toBe(3);
  });

  it('rejects a level above maxLevel', () => {
    const run = newRun();
    dispatch(run, { type: 'editor.addPart', partId: 'flagellum', appearance });
    dispatch(run, { type: 'editor.addPart', partId: 'flagellum', appearance });
    const before = structuredClone(run.state);
    expect(dispatch(run, { type: 'editor.addPart', partId: 'flagellum', appearance })).toEqual({
      ok: false,
      reason: 'editor.part.maxLevel',
      params: { partId: 'flagellum', maxLevel: 3 },
    });
    expect(run.state).toStrictEqual(before);
  });

  it('replaces the mouth, because mouths are one type', () => {
    const run = newRun();
    dispatch(run, { type: 'editor.addPart', partId: 'mouth-biter', appearance });
    const mouths = run.state.species.body.parts.filter((p) => p.partType === 'mouth');
    expect(mouths).toEqual([{ partId: 'mouth-biter', partType: 'mouth', level: 1, appearance }]);
  });

  it('adds a new part type with level 1', () => {
    const run = newRun();
    dispatch(run, { type: 'editor.addPart', partId: 'fin', appearance });
    expect(run.state.species.body.parts.map((p) => [p.partId, p.level])).toEqual([
      ['flagellum', 1],
      ['mouth-filter', 1],
      ['fin', 1],
    ]);
  });

  it('rejects an unknown part and changes nothing', () => {
    const run = newRun();
    const before = structuredClone(run.state);
    expect(dispatch(run, { type: 'editor.addPart', partId: 'eye', appearance })).toMatchObject({
      ok: false,
      reason: 'editor.part.unknown',
    });
    expect(run.state).toStrictEqual(before);
  });

  it('sets the body plan without locking it', () => {
    const run = newRun();
    expect(dispatch(run, { type: 'editor.setBodyPlan', bodyPlan: 'vertebrate' })).toEqual({
      ok: true,
    });
    expect(run.state.species.axes.bodyPlan).toEqual({ value: 'vertebrate', locked: false });
  });

  it('rejects a body plan on a locked axis', () => {
    const run = newRun();
    run.state.species.axes.bodyPlan = { value: 'segmented', locked: true };
    const before = structuredClone(run.state);
    expect(dispatch(run, { type: 'editor.setBodyPlan', bodyPlan: 'vertebrate' })).toEqual({
      ok: false,
      reason: 'editor.bodyPlan.locked',
    });
    expect(run.state).toStrictEqual(before);
  });

  it('keeps appearance out of every rule value', () => {
    const run = newRun();
    const big = { ...appearance, size: 9, color: '#ff0000' };
    dispatch(run, { type: 'editor.addPart', partId: 'fin', appearance: big });
    expect(run.state.species.modifiers).toEqual([]);
    expect(effectiveValue(420, run.state.species.modifiers, 'p1.thrust')).toBe(420);
  });
});
