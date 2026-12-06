import { TICKS_PER_SECOND } from '@ad-astra/core';
import type { PhaseId } from '@ad-astra/core';

/**
 * At most N ticks per frame (AD-13). At 3× speed and 30 FPS six ticks are due, at 1× and 60 FPS
 * one; N = 8 only bites below 22.5 FPS at 3× or 7.5 FPS at 1×, far below OKR-1/OKR-2.
 */
export const MAX_TICKS_PER_FRAME = 8;
export const TICK_MS = 1000 / TICKS_PER_SECOND;
/** Throttle for UI signals and stats: at most 10 Hz (AD-5). */
export const PUBLISH_INTERVAL_MS = 100;
/** Game speeds the player can choose with 1/2/3 (GDD *Controls and Input*). */
export const SPEEDS = [1, 2, 3] as const;
export type Speed = (typeof SPEEDS)[number];

/** Phases with selectable speed (AD-3); elsewhere game time always runs at 1×. */
const SPEED_PHASES: readonly PhaseId[] = ['p3', 'p4a'];

/** The speed that applies in `phase` when the player chose `speed`. */
export function speedIn(phase: PhaseId, speed: Speed): Speed {
  return SPEED_PHASES.includes(phase) ? speed : 1;
}

/** Tolerance so that a frame of exactly one tick is not lost to floating point error. */
const EPSILON = 1e-9;

export interface LoopHost {
  now(): number;
  requestFrame(callback: (time: number) => void): number;
  cancelFrame(handle: number): void;
  isHidden(): boolean;
}

export interface LoopStats {
  fps: number;
  /** Average compute time per tick in ms over the last publish interval. */
  tickMs: number;
}

export interface LoopCallbacks {
  /** Before the ticks of a frame, e.g. to send changed input as commands. */
  beforeTicks(): void;
  tick(): void;
  render(alpha: number): void;
  /** Real time in ms that the game actually ran (not paused, tab visible). */
  playTime?(ms: number): void;
  /** At most every `PUBLISH_INTERVAL_MS`: feed throttled UI signals and the overlay. */
  publish?(stats: LoopStats): void;
}

export const browserLoopHost: LoopHost = {
  now: () => performance.now(),
  requestFrame: (callback) => requestAnimationFrame(callback),
  cancelFrame: (handle) => cancelAnimationFrame(handle),
  isHidden: () => document.visibilityState === 'hidden',
};

/**
 * The only game loop (AD-13): collects game time (real time × speed), runs the due ticks (at most
 * `MAX_TICKS_PER_FRAME`, the rest is dropped and never caught up), then renders with `alpha`.
 * Paused or with a hidden tab no ticks run.
 */
export class GameLoop {
  paused = false;
  /** Game time per real time; multiplies the collected time, the tick cap stays (AD-13). */
  speed: Speed = 1;
  private last: number | null = null;
  private accumulator = 0;
  private alpha = 0;
  private handle: number | null = null;
  private window = { start: null as number | null, frames: 0, ticks: 0, tickTime: 0 };

  constructor(
    private readonly callbacks: LoopCallbacks,
    private readonly host: LoopHost = browserLoopHost,
  ) {}

  start(): void {
    if (this.handle !== null) return;
    this.last = null;
    this.handle = this.host.requestFrame(this.onFrame);
  }

  stop(): void {
    if (this.handle !== null) this.host.cancelFrame(this.handle);
    this.handle = null;
  }

  /** Forget the last frame time, e.g. after the tab was hidden, so no time piles up. */
  resetClock(): void {
    this.last = null;
    this.accumulator = 0;
  }

  /** One frame; returns the number of ticks run. Public for tests. */
  frame(now: number): number {
    const elapsed = this.last === null ? 0 : Math.max(0, now - this.last);
    this.last = now;
    const running = !this.paused && !this.host.isHidden();
    let ticks = 0;
    if (running) {
      this.callbacks.beforeTicks();
      this.accumulator += elapsed * this.speed;
      const due = Math.floor(this.accumulator / TICK_MS + EPSILON);
      ticks = Math.min(due, MAX_TICKS_PER_FRAME);
      const started = this.host.now();
      for (let i = 0; i < ticks; i += 1) this.callbacks.tick();
      this.window.tickTime += this.host.now() - started;
      this.window.ticks += ticks;
      this.accumulator = Math.max(0, this.accumulator - due * TICK_MS);
      this.alpha = this.accumulator / TICK_MS;
      if (elapsed > 0) this.callbacks.playTime?.(elapsed);
    } else {
      this.accumulator = 0;
    }
    this.callbacks.render(this.alpha);
    this.publish(now);
    return ticks;
  }

  private readonly onFrame = (time: number): void => {
    this.handle = this.host.requestFrame(this.onFrame);
    this.frame(time);
  };

  private publish(now: number): void {
    const w = this.window;
    w.start ??= now;
    w.frames += 1;
    const span = now - w.start;
    if (span < PUBLISH_INTERVAL_MS) return;
    this.callbacks.publish?.({
      fps: ((w.frames - 1) * 1000) / span,
      tickMs: w.ticks > 0 ? w.tickTime / w.ticks : 0,
    });
    this.window = { start: now, frames: 1, ticks: 0, tickTime: 0 };
  }
}
