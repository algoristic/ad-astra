import type { Vec2 } from '@ad-astra/core';

/** Width and height of a tile diamond in pixels at zoom 1 (2:1 isometry). */
export const TILE_W = 64;
export const TILE_H = 32;

/** World point in tiles to the isometric plane (pixels at zoom 1, origin at tile 0/0). */
export function toIso(point: Readonly<Vec2>): Vec2 {
  return { x: ((point.x - point.y) * TILE_W) / 2, y: ((point.x + point.y) * TILE_H) / 2 };
}

/** Inverse of `toIso`. */
export function fromIso(point: Readonly<Vec2>): Vec2 {
  const a = (2 * point.x) / TILE_W;
  const b = (2 * point.y) / TILE_H;
  return { x: (a + b) / 2, y: (b - a) / 2 };
}
