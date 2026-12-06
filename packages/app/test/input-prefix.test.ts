import { COMMAND_TYPES } from '@ad-astra/core';
import { describe, expect, it } from 'vitest';
import {
  isMovementPhase,
  MOVEMENT_PHASES,
  setSteerDirection,
  setThrust,
  setTurn,
} from '../src/input/movement-commands';

describe('movement commands per phase', () => {
  it.each(MOVEMENT_PHASES)('carry the prefix of %s', (phase) => {
    for (const command of [
      setThrust(phase, 1),
      setTurn(phase, -1),
      setSteerDirection(phase, 1.57),
      setSteerDirection(phase, null),
    ]) {
      expect(command.type.startsWith(`${phase}.`)).toBe(true);
      expect(COMMAND_TYPES).toContain(command.type);
    }
  });

  it('are the controls of phase 1 and 2 only; phase 3 has none', () => {
    expect(isMovementPhase('p1')).toBe(true);
    expect(isMovementPhase('p2')).toBe(true);
    expect(isMovementPhase('p3')).toBe(false);
    expect(isMovementPhase('p4a')).toBe(false);
  });

  it('send the values unchanged', () => {
    expect(setThrust('p2', 1)).toEqual({ type: 'p2.setThrust', thrust: 1 });
    expect(setTurn('p1', -1)).toEqual({ type: 'p1.setTurn', turn: -1 });
    expect(setSteerDirection('p2', null)).toEqual({
      type: 'p2.setSteerDirection',
      direction: null,
    });
  });
});
