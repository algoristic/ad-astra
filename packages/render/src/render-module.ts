import type { Vec2 } from '@ad-astra/core';
import type { RenderSurface } from './renderer';

/**
 * Same interface for every phase (AD-13): mount, draw, camera pull-back for the departure, unmount.
 * Render modules have no clock of their own; the app loop calls `draw` once per frame with the
 * snapshot and `alpha`, and during the departure `pullBack` before each `draw`.
 */
export interface RenderModule<View> {
  mount(surface: RenderSurface): void;
  /** `alpha` interpolates between the previous and the current tick (AD-7). */
  draw(view: View, alpha: number): void;
  /** Camera pull-back of the departure; `progress` runs from 0 to 1, the app owns the timing. */
  pullBack(progress: number): void;
  /** Screen point (CSS pixels relative to the canvas) to world coordinates (AD-13). */
  screenToWorld(point: Readonly<Vec2>): Vec2;
  /** World point to screen point (CSS pixels relative to the canvas), e.g. for frame selection. */
  worldToScreen(point: Readonly<Vec2>): Vec2;
  destroy(): void;
}

/** Zoom at the end of the pull-back, relative to the zoom of the phase. */
export const PULL_BACK_END_ZOOM = 0.12;

/** Smooth start and end, `t` in 0..1. */
export function easeInOut(t: number): number {
  const c = Math.min(Math.max(t, 0), 1);
  return c * c * (3 - 2 * c);
}

/** Zoom factor of the pull-back at `progress` (1 at the start, `PULL_BACK_END_ZOOM` at the end). */
export function pullBackZoom(progress: number): number {
  return 1 - (1 - PULL_BACK_END_ZOOM) * easeInOut(progress);
}
