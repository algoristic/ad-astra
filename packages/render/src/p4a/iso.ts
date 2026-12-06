import type { Vec2 } from '@ad-astra/core';

/** Pixels per world unit along an axis at zoom 1 (2:1 isometry, as in phase 3). */
export const UNIT_W = 64;
export const UNIT_H = 32;

/** World point to the isometric plane (pixels at zoom 1). */
export function toIso(point: Readonly<Vec2>): Vec2 {
  return { x: ((point.x - point.y) * UNIT_W) / 2, y: ((point.x + point.y) * UNIT_H) / 2 };
}

/** Inverse of `toIso`. */
export function fromIso(point: Readonly<Vec2>): Vec2 {
  const a = (2 * point.x) / UNIT_W;
  const b = (2 * point.y) / UNIT_H;
  return { x: (a + b) / 2, y: (b - a) / 2 };
}
