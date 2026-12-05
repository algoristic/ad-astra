import type { P1State } from '../../schemas/p1-state';
import { clamp, wrapAngle } from '../../sim/math';
import { zoneAt } from './map';
import type { P1Rules } from './rules';

/**
 * Thrust and turn for this tick: the mouse direction wins over held keys. The mouse turn is
 * damped by `angularVelocity·turnInertia`; with turn rate R and inertia τ the damping ratio is
 * (1+Rτ)/(2√(Rτ)) ≥ 1, so the cell never overshoots the direction.
 */
function steering(state: P1State, rules: P1Rules): { thrust: number; turn: number } {
  const { input, cell } = state;
  if (input.steerDirection === null) return { thrust: input.thrust, turn: input.turn };
  const offset = wrapAngle(input.steerDirection - cell.heading);
  const damping = cell.angularVelocity * rules.turnDampingTicks;
  return { thrust: 1, turn: clamp(offset - damping, -1, 1) };
}

/**
 * Moves the cell one tick. The turn speed approaches `turn × turnRate` with the time constant
 * `turnInertia`; thrust acts along the heading; velocity decays with `exp(−drag·dt)` and is
 * capped at `maxSpeed`; the current of the zone is added on top.
 */
export function moveCell(state: P1State, rules: P1Rules): void {
  const cell = state.cell;
  cell.prevPosition = { x: cell.position.x, y: cell.position.y };
  cell.prevHeading = cell.heading;

  const { thrust, turn } = steering(state, rules);
  const targetTurnSpeed = turn * rules.turnRatePerTick;
  cell.angularVelocity += (targetTurnSpeed - cell.angularVelocity) * rules.turnBlend;
  cell.heading = wrapAngle(cell.heading + cell.angularVelocity);

  let vx =
    (cell.velocity.x + Math.cos(cell.heading) * thrust * rules.thrustPerTick) * rules.dragFactor;
  let vy =
    (cell.velocity.y + Math.sin(cell.heading) * thrust * rules.thrustPerTick) * rules.dragFactor;
  const speed = Math.hypot(vx, vy);
  if (speed > rules.maxSpeedPerTick) {
    vx *= rules.maxSpeedPerTick / speed;
    vy *= rules.maxSpeedPerTick / speed;
  }

  const zone = zoneAt(state.map.zones, rules, cell.position);
  const currentX = zone ? Math.cos(zone.direction) * zone.currentSpeed : 0;
  const currentY = zone ? Math.sin(zone.direction) * zone.currentSpeed : 0;
  const x = cell.position.x + vx + currentX;
  const y = cell.position.y + vy + currentY;
  const clampedX = clamp(x, 0, state.map.width);
  const clampedY = clamp(y, 0, state.map.height);
  cell.position = { x: clampedX + 0, y: clampedY + 0 };
  cell.velocity = { x: clampedX === x ? vx + 0 : 0, y: clampedY === y ? vy + 0 : 0 };

  const spent = rules.basalPerTick + thrust * rules.thrustEnergyPerTick;
  cell.energy = Math.max(0, cell.energy - spent);
}
