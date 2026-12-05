import type { Vec2 } from '@ad-astra/core';
import type { RenderSurface } from './renderer';

/**
 * Same interface for every phase (AD-13): mount, draw, unmount. Render modules have no clock of
 * their own; the app loop calls `draw` once per frame with the snapshot and `alpha`.
 */
export interface RenderModule<View> {
  mount(surface: RenderSurface): void;
  /** `alpha` interpolates between the previous and the current tick (AD-7). */
  draw(view: View, alpha: number): void;
  /** Screen point (CSS pixels relative to the canvas) to world coordinates (AD-13). */
  screenToWorld(point: Readonly<Vec2>): Vec2;
  destroy(): void;
}
