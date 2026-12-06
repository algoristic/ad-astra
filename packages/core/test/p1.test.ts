import { describe, expect, it } from 'vitest';
import { dispatch, snapshot, tick, TICKS_PER_SECOND } from '../src/index';
import type { P1Content } from '../src/index';
import { newRun, p1Content, ticks, viewOf } from './fixtures';
import type { P1Run } from './fixtures';

const still: P1Content = {
  ...p1Content,
  current: { calm: { min: 0, max: 0 }, medium: { min: 0, max: 0 }, strong: { min: 0, max: 0 } },
  food: { ...p1Content.food, count: 0 },
};

/** Wraps an angle into [-π, π). */
const wrapAngle = (angle: number) =>
  angle - 2 * Math.PI * Math.floor((angle + Math.PI) / (2 * Math.PI));

const cellOf = (run: P1Run) => run.state.phase.state.cell;
const speedPerSecond = (run: P1Run) =>
  Math.hypot(cellOf(run).velocity.x, cellOf(run).velocity.y) * TICKS_PER_SECOND;

describe('phase 1 movement', () => {
  it('starts in the middle of the map at rest', () => {
    const run = newRun(1, still);
    expect(cellOf(run).position).toEqual({ x: 2000, y: 2000 });
    expect(run.state.phase.state.generation).toBe(1);
    expect(cellOf(run).energy).toBe(40);
  });

  it('accelerates along the heading and never exceeds the max speed', () => {
    const run = newRun(1, still);
    dispatch(run, { type: 'p1.setThrust', thrust: 1 });
    tick(run);
    expect(cellOf(run).velocity.x).toBeCloseTo((420 / 3600) * Math.exp(-1.6 / 60), 12);
    expect(cellOf(run).velocity.y).toBe(0);
    ticks(run, 4 * TICKS_PER_SECOND, tick);
    expect(speedPerSecond(run)).toBeCloseTo(220, 6);
    expect(cellOf(run).position.x).toBeGreaterThan(2000);
    expect(cellOf(run).prevPosition.x).toBeLessThan(cellOf(run).position.x);
  });

  it('slows down with exp(−drag·dt) without thrust', () => {
    const run = newRun(1, still);
    dispatch(run, { type: 'p1.setThrust', thrust: 1 });
    ticks(run, 30, tick);
    dispatch(run, { type: 'p1.setThrust', thrust: 0 });
    const before = speedPerSecond(run);
    ticks(run, TICKS_PER_SECOND, tick);
    expect(speedPerSecond(run)).toBeCloseTo(before * Math.exp(-1.6), 6);
  });

  it('turns with inertia towards turn × turnRate', () => {
    const run = newRun(1, still);
    dispatch(run, { type: 'p1.setTurn', turn: 1 });
    tick(run);
    const full = 2.5 / 60;
    expect(cellOf(run).angularVelocity).toBeCloseTo(full * (1 - Math.exp(-1 / 60 / 0.65)), 12);
    ticks(run, 5 * TICKS_PER_SECOND, tick);
    expect(cellOf(run).angularVelocity).toBeCloseTo(full, 4);
    dispatch(run, { type: 'p1.setTurn', turn: -1 });
    tick(run);
    expect(cellOf(run).angularVelocity).toBeGreaterThan(-full);
    expect(cellOf(run).angularVelocity).toBeLessThan(full);
  });

  it('drifts with the current of its zone', () => {
    const drifting: P1Content = {
      ...still,
      current: {
        calm: { min: 30, max: 30 },
        medium: { min: 30, max: 30 },
        strong: { min: 30, max: 30 },
      },
    };
    const run = newRun(1, drifting);
    tick(run);
    const moved = Math.hypot(cellOf(run).position.x - 2000, cellOf(run).position.y - 2000);
    expect(moved).toBeCloseTo(30 / 60, 10);
  });

  it.each([
    // Settling times measured with the specified formula: 90° ≈ 3.5 s, 180° ≈ 4.3 s.
    ['90°', Math.PI / 2, 4],
    ['180°', Math.PI, 4.5],
  ])(
    'turns %s towards the mouse direction without overshoot and swims there',
    (_, target, settled) => {
      const run = newRun(1, still);
      expect(dispatch(run, { type: 'p1.setSteerDirection', direction: target })).toEqual({
        ok: true,
      });
      const tolerance = 0.02;
      const error = () => wrapAngle(target - cellOf(run).heading);
      const side = Math.sign(error());
      for (let t = 1; t <= 10 * TICKS_PER_SECOND; t += 1) {
        tick(run);
        // The remaining error never changes sign by more than the tolerance (no overshoot).
        expect(side * error()).toBeGreaterThanOrEqual(-tolerance);
        if (t >= settled * TICKS_PER_SECOND)
          expect(Math.abs(error())).toBeLessThanOrEqual(tolerance);
      }
      const dx = cellOf(run).position.x - 2000;
      const dy = cellOf(run).position.y - 2000;
      expect(Math.hypot(dx, dy)).toBeGreaterThan(1000);
      expect(Math.abs(wrapAngle(Math.atan2(dy, dx) - target))).toBeLessThan(0.3);
    },
  );

  it('keeps the direction while the cell swims on (no circling)', () => {
    const run = newRun(1, still);
    dispatch(run, { type: 'p1.setSteerDirection', direction: Math.PI });
    ticks(run, 10 * TICKS_PER_SECOND, tick);
    expect(Math.abs(cellOf(run).heading)).toBeCloseTo(Math.PI, 2);
    expect(cellOf(run).position.x).toBeLessThan(2000 - 1000);
  });

  it('releases the mouse direction with null and falls back to the keys', () => {
    const run = newRun(1, still);
    dispatch(run, { type: 'p1.setSteerDirection', direction: Math.PI / 2 });
    ticks(run, TICKS_PER_SECOND, tick);
    dispatch(run, { type: 'p1.setSteerDirection', direction: null });
    expect(run.state.phase.state.input.steerDirection).toBeNull();
    const energy = cellOf(run).energy;
    ticks(run, 3 * TICKS_PER_SECOND, tick);
    expect(Math.abs(cellOf(run).angularVelocity)).toBeLessThan(0.001);
    expect(cellOf(run).energy).toBeCloseTo(energy - 0.3, 10);
  });

  it('stays inside the map', () => {
    const run = newRun(1, still);
    dispatch(run, { type: 'p1.setThrust', thrust: 1 });
    ticks(run, 30 * TICKS_PER_SECOND, tick);
    expect(cellOf(run).position.x).toBe(4000);
    expect(cellOf(run).velocity.x).toBe(0);
  });

  it('spends basal energy and more with thrust', () => {
    const idle = newRun(1, still);
    ticks(idle, TICKS_PER_SECOND, tick);
    expect(cellOf(idle).energy).toBeCloseTo(40 - 0.1, 10);
    const swimming = newRun(1, still);
    dispatch(swimming, { type: 'p1.setThrust', thrust: 1 });
    ticks(swimming, TICKS_PER_SECOND, tick);
    expect(cellOf(swimming).energy).toBeCloseTo(40 - 0.6, 10);
  });
});

describe('phase 1 food', () => {
  it('eats food on contact; energy rises and the food count stays', () => {
    const run = newRun(1, { ...still, food: { ...still.food, count: 5 } });
    const state = run.state.phase.state;
    const target = state.food[0];
    if (!target) throw new Error('no food');
    target.position = { x: 2010, y: 2000 };
    const eatenId = target.id;
    tick(run);
    expect(cellOf(run).energy).toBeCloseTo(40 + 5 - 0.1 / 60, 10);
    expect(state.food).toHaveLength(5);
    expect(state.food.map((f) => f.id)).not.toContain(eatenId);
  });

  it('caps energy at the maximum', () => {
    const run = newRun(1, { ...still, food: { ...still.food, count: 1 } });
    cellOf(run).energy = 99;
    const food = run.state.phase.state.food[0];
    if (!food) throw new Error('no food');
    food.position = { x: 2000, y: 2000 };
    tick(run);
    expect(cellOf(run).energy).toBe(100);
  });
});

describe('phase 1 offspring', () => {
  it('creates an offspring of the next generation from the threshold on', () => {
    const run = newRun(1, still);
    cellOf(run).energy = 80;
    expect(viewOf(snapshot(run), 'p1').p1.canSpawnOffspring).toBe(true);
    expect(dispatch(run, { type: 'p1.spawnOffspring' })).toEqual({ ok: true });
    expect(run.state.phase.state.generation).toBe(2);
    expect(cellOf(run).energy).toBe(40);
  });

  it('rejects offspring below the threshold and changes nothing', () => {
    const run = newRun(1, still);
    cellOf(run).energy = 79.9;
    const before = structuredClone(run.state);
    expect(dispatch(run, { type: 'p1.spawnOffspring' })).toEqual({
      ok: false,
      reason: 'p1.offspring.notEnoughEnergy',
      params: { threshold: 80 },
    });
    expect(run.state).toStrictEqual(before);
  });
});
