import { describe, expect, it } from 'vitest';
import { DEFAULT_KEY_BINDINGS, rebind } from '../src/input/key-bindings';

describe('rebind', () => {
  it('swaps: the action that held the key gets the slot’s previous key', () => {
    const next = rebind(DEFAULT_KEY_BINDINGS, 'thrust', 0, 'Escape');
    expect(next.thrust).toEqual(['Escape', 'ArrowUp']);
    expect(next.menu).toEqual(['KeyW']);
  });

  it('refuses when the slot was empty and the other action would lose its only key', () => {
    const next = rebind(DEFAULT_KEY_BINDINGS, 'pause', 1, 'Escape');
    expect(next).toBe(DEFAULT_KEY_BINDINGS);
    expect(next.menu).toEqual(['Escape']);
  });
});
