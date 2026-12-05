import { currentClassSchema } from '../../schemas/p1-state';
import type { P1Zone } from '../../schemas/p1-state';
import type { Vec2 } from '../../schemas/common';
import { clamp, TAU } from '../../sim/math';
import type { PhaseContext } from '../phase-module';
import type { P1Rules } from './rules';

/** Generates the zone grid with its currents from the `p1.map` stream. */
export function createZones(rules: P1Rules, ctx: PhaseContext): P1Zone[] {
  const random = ctx.random('p1.map');
  const { width, height, zoneColumns, zoneRows } = rules.map;
  const w = width / zoneColumns;
  const h = height / zoneRows;
  const classes = currentClassSchema.options;
  const zones: P1Zone[] = [];
  for (let row = 0; row < zoneRows; row += 1) {
    for (let column = 0; column < zoneColumns; column += 1) {
      const currentClass = random.pick(classes);
      const speed = rules.currentPerTick[currentClass];
      zones.push({
        x: column * w,
        y: row * h,
        w,
        h,
        currentClass,
        currentSpeed: random.range(speed.min, speed.max),
        direction: random.range(0, TAU),
      });
    }
  }
  return zones;
}

/** The zone that contains a position (positions on the far edge belong to the last zone). */
export function zoneAt(zones: readonly P1Zone[], rules: P1Rules, position: Readonly<Vec2>) {
  const { width, height, zoneColumns, zoneRows } = rules.map;
  const column = clamp(Math.floor((position.x / width) * zoneColumns), 0, zoneColumns - 1);
  const row = clamp(Math.floor((position.y / height) * zoneRows), 0, zoneRows - 1);
  return zones[row * zoneColumns + column];
}
