import { describe, expect, it } from 'vitest';
import { GameLoop, MAX_TICKS_PER_FRAME, speedIn, TICK_MS } from '../src/app/loop/game-loop';
import type { LoopHost } from '../src/app/loop/game-loop';

function setup() {
  const host = { hidden: false, clock: 0 };
  const loopHost: LoopHost = {
    now: () => host.clock,
    requestFrame: () => 1,
    cancelFrame: () => undefined,
    isHidden: () => host.hidden,
  };
  const counts = { ticks: 0, renders: 0, playTime: 0, alpha: 0 };
  const loop = new GameLoop(
    {
      beforeTicks: () => undefined,
      tick: () => (counts.ticks += 1),
      render: (alpha) => {
        counts.renders += 1;
        counts.alpha = alpha;
      },
      playTime: (ms) => (counts.playTime += ms),
    },
    loopHost,
  );
  return { host, loop, counts };
}

describe('game loop (AD-13)', () => {
  it('runs one tick per 60 Hz frame and interpolates in between', () => {
    const { loop, counts } = setup();
    loop.frame(0);
    expect(loop.frame(TICK_MS)).toBe(1);
    expect(loop.frame(TICK_MS * 1.5)).toBe(0);
    expect(counts.alpha).toBeCloseTo(0.5, 10);
    expect(loop.frame(TICK_MS * 2)).toBe(1);
    expect(counts.ticks).toBe(2);
    expect(counts.renders).toBe(4);
  });

  it('runs two ticks per frame on a 30 FPS display and none on some 144 Hz frames', () => {
    const { loop } = setup();
    loop.frame(0);
    expect(loop.frame(2 * TICK_MS)).toBe(2);
    expect(loop.frame(2 * TICK_MS + 1000 / 144)).toBe(0);
  });

  it('caps a frame stall of 0.5 s at 8 ticks and drops the rest without catching up', () => {
    const { loop, counts } = setup();
    expect(MAX_TICKS_PER_FRAME).toBe(8);
    loop.frame(0);
    expect(loop.frame(500)).toBe(8);
    expect(loop.frame(500 + TICK_MS)).toBe(1);
    expect(counts.ticks).toBe(9);
  });

  it('runs no ticks while paused, and play time stands still', () => {
    const { loop, counts } = setup();
    loop.frame(0);
    loop.frame(TICK_MS);
    const playTime = counts.playTime;
    loop.paused = true;
    for (let i = 2; i < 100; i += 1) expect(loop.frame(i * TICK_MS)).toBe(0);
    expect(counts.playTime).toBe(playTime);
    expect(counts.renders).toBe(100);
    loop.paused = false;
    expect(loop.frame(100 * TICK_MS)).toBe(1);
  });

  it('runs no ticks while the tab is hidden and does not catch up afterwards', () => {
    const { host, loop, counts } = setup();
    loop.frame(0);
    host.hidden = true;
    expect(loop.frame(TICK_MS)).toBe(0);
    host.hidden = false;
    loop.resetClock();
    expect(loop.frame(60_000)).toBe(0);
    expect(loop.frame(60_000 + TICK_MS)).toBe(1);
    expect(counts.playTime).toBeCloseTo(TICK_MS, 10);
  });

  it.each([1, 2, 3] as const)('runs %i× the ticks per second of game time at speed %i', (speed) => {
    const { loop, counts } = setup();
    loop.speed = speed;
    loop.frame(0);
    for (let i = 1; i <= 60; i += 1) loop.frame(i * TICK_MS);
    expect(counts.ticks).toBe(60 * speed);
    expect(counts.playTime).toBeCloseTo(60 * TICK_MS, 6);
  });

  it('keeps the cap of 8 ticks per frame at speed 3', () => {
    const { loop } = setup();
    loop.speed = 3;
    loop.frame(0);
    expect(loop.frame(4 * TICK_MS)).toBe(MAX_TICKS_PER_FRAME);
  });
});

describe('speedIn', () => {
  it('applies the chosen speed only in phase 3 and 4a', () => {
    expect(speedIn('p1', 3)).toBe(1);
    expect(speedIn('p2', 2)).toBe(1);
    expect(speedIn('p3', 3)).toBe(3);
    expect(speedIn('p4a', 2)).toBe(2);
  });
});
