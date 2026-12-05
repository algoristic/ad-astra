import type { Vec2 } from '@ad-astra/core';

/** Pointers closer than this to the cell (in screen pixels) give no direction. */
export const STEER_DEAD_ZONE_PX = 4;
/** Directions are rounded to 1/this radians (0.01 rad) so pointer jitter sends no command. */
const STEPS_PER_RADIAN = 100;

/**
 * World direction from the cell to the pointer, in radians (−π..π). The camera keeps the cell at
 * `center` of the screen, so the screen angle equals the world angle. Returns `null` inside the
 * dead zone around the cell.
 */
export function steerDirection(pointer: Readonly<Vec2>, center: Readonly<Vec2>): number | null {
  const dx = pointer.x - center.x;
  const dy = pointer.y - center.y;
  if (Math.hypot(dx, dy) <= STEER_DEAD_ZONE_PX) return null;
  // Rounding keeps the angle within ±3.14, inside the command's −π..π; `+ 0` turns −0 into 0.
  return Math.round(Math.atan2(dy, dx) * STEPS_PER_RADIAN) / STEPS_PER_RADIAN + 0;
}
