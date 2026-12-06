import { describe, expect, it } from 'vitest';
import { DEFAULT_KEY_BINDINGS, mergeStoredBindings, rebind } from '../src/input/key-bindings';

describe('rebind', () => {
  it('swaps: the action that held the key gets the slot’s previous key', () => {
    const next = rebind(DEFAULT_KEY_BINDINGS, 'thrust', 0, 'Escape');
    expect(next.thrust).toEqual(['Escape', 'ArrowUp']);
    expect(next.menu).toEqual(['KeyW']);
  });

  it('refuses when the slot was empty and the other action would lose its only key', () => {
    const next = rebind(DEFAULT_KEY_BINDINGS, 'pause', 2, 'Escape');
    expect(next).toBe(DEFAULT_KEY_BINDINGS);
    expect(next.menu).toEqual(['Escape']);
  });
});

/** A binding table as Story 1.1 stored it: without departure and speed, pause only on P. */
const STORY_1_1 = {
  thrust: ['KeyI'],
  turnLeft: ['KeyJ'],
  turnRight: ['KeyL', 'Digit2'],
  spawnOffspring: ['KeyF'],
  menu: ['Escape'],
  pause: ['KeyP'],
};

describe('mergeStoredBindings', () => {
  it('keeps the own keys of a stored table from Story 1.1', () => {
    const merged = mergeStoredBindings(STORY_1_1);
    expect(merged?.thrust).toEqual(['KeyI']);
    expect(merged?.turnRight).toEqual(['KeyL', 'Digit2']);
    expect(merged?.pause).toEqual(['KeyP']);
  });

  it('gives new actions their default keys, except keys already taken', () => {
    const merged = mergeStoredBindings(STORY_1_1);
    expect(merged?.depart).toEqual(['KeyB']);
    expect(merged?.speed1).toEqual(['Digit1']);
    expect(merged?.speed2).toEqual([]);
    expect(merged?.speed3).toEqual(['Digit3']);
  });

  it('keeps a complete stored table as it is and rejects what is no table', () => {
    expect(mergeStoredBindings(DEFAULT_KEY_BINDINGS)).toEqual(DEFAULT_KEY_BINDINGS);
    expect(mergeStoredBindings(null)).toBeNull();
    expect(mergeStoredBindings('KeyW')).toBeNull();
    expect(mergeStoredBindings({ thrust: 'KeyW' })).toBeNull();
  });

  it('gives the actions of phase 4a their keys N and I, unless a stored table holds them', () => {
    expect(DEFAULT_KEY_BINDINGS.buildShip).toEqual(['KeyN']);
    expect(DEFAULT_KEY_BINDINGS.invade).toEqual(['KeyI']);
    const merged = mergeStoredBindings(STORY_1_1);
    expect(merged?.buildShip).toEqual(['KeyN']);
    expect(merged?.invade).toEqual([]);
  });

  it('has Space for pause and B, 1, 2, 3 for departure and speed by default', () => {
    expect(DEFAULT_KEY_BINDINGS.pause).toEqual(['KeyP', 'Space']);
    expect(DEFAULT_KEY_BINDINGS.depart).toEqual(['KeyB']);
    expect([
      DEFAULT_KEY_BINDINGS.speed1,
      DEFAULT_KEY_BINDINGS.speed2,
      DEFAULT_KEY_BINDINGS.speed3,
    ]).toEqual([['Digit1'], ['Digit2'], ['Digit3']]);
  });
});
