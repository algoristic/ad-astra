import { describe, expect, it } from 'vitest';
import { steerDirection } from '../src/input/steer-direction';

const center = { x: 400, y: 300 };

describe('steerDirection', () => {
  it('is the angle from the screen centre (the cell) to the pointer', () => {
    expect(steerDirection({ x: 500, y: 300 }, center)).toBe(0);
    expect(steerDirection({ x: 400, y: 400 }, center)).toBe(1.57);
    expect(steerDirection({ x: 400, y: 200 }, center)).toBe(-1.57);
    expect(steerDirection({ x: 300, y: 300 }, center)).toBe(3.14);
    expect(steerDirection({ x: 300, y: 400 }, center)).toBe(2.36);
  });

  it('rounds to 0.01 rad and stays within −π..π', () => {
    expect(steerDirection({ x: 300, y: 299.999 }, center)).toBe(-3.14);
    for (let i = 0; i < 360; i += 1) {
      const a = (i / 180) * Math.PI;
      const direction = steerDirection(
        { x: center.x + Math.cos(a) * 50, y: center.y + Math.sin(a) * 50 },
        center,
      );
      expect(direction).not.toBeNull();
      expect(Math.abs(direction ?? 0)).toBeLessThanOrEqual(Math.PI);
      expect(Math.round((direction ?? 0) * 100) / 100).toBe(direction);
    }
  });

  it('is null within 4 px of the centre', () => {
    expect(steerDirection(center, center)).toBeNull();
    expect(steerDirection({ x: 404, y: 300 }, center)).toBeNull();
    expect(steerDirection({ x: 402, y: 302 }, center)).toBeNull();
    expect(steerDirection({ x: 405, y: 300 }, center)).toBe(0);
  });
});
