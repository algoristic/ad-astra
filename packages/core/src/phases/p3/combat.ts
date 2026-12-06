import type { Vec2 } from '../../schemas/common';
import type { P3State, P3Unit } from '../../schemas/p3-state';
import { distanceSquared } from '../../sim/math';
import type { P3Rules } from './rules';

function nearestEnemy(unit: Readonly<P3Unit>, units: readonly P3Unit[]) {
  let nearest: P3Unit | null = null;
  let best = Infinity;
  for (const other of units) {
    if (other.faction === unit.faction) continue;
    const d = distanceSquared(unit.position, other.position);
    if (d < best) {
      best = d;
      nearest = other;
    }
  }
  return nearest ? { unit: nearest, distanceSquared: best } : null;
}

/** Moves `from` towards `to` by at most `step`; returns the new position and whether it arrived. */
function stepTowards(from: Readonly<Vec2>, to: Readonly<Vec2>, step: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= step) return { position: { x: to.x, y: to.y }, arrived: true };
  const scale = step / distance;
  return { position: { x: from.x + dx * scale + 0, y: from.y + dy * scale + 0 }, arrived: false };
}

/**
 * Melee of the grey phase 3: a unit with an enemy in range fights; otherwise it follows its order,
 * or, standing, walks towards the nearest enemy within the engage range. Every unit decides from
 * the positions at the start of the tick; then all moves and all damage apply at once, so the
 * order of the units does not matter.
 */
export function fight(state: P3State, rules: P3Rules): void {
  const { warrior } = rules;
  const damage = new Map<number, number>();
  const moves: { unit: P3Unit; position: Vec2; arrived: boolean }[] = [];
  for (const unit of state.units) {
    const enemy = nearestEnemy(unit, state.units);
    if (enemy && enemy.distanceSquared <= warrior.rangeSquared) {
      damage.set(enemy.unit.id, (damage.get(enemy.unit.id) ?? 0) + warrior.damagePerTick);
    } else if (unit.order) {
      moves.push({ unit, ...stepTowards(unit.position, unit.order, warrior.speedPerTick) });
    } else if (enemy && enemy.distanceSquared <= warrior.engageRangeSquared) {
      const moved = stepTowards(unit.position, enemy.unit.position, warrior.speedPerTick);
      moves.push({ unit, position: moved.position, arrived: false });
    }
  }
  for (const unit of state.units) unit.prevPosition = { ...unit.position };
  for (const { unit, position, arrived } of moves) {
    unit.position = position;
    if (arrived) unit.order = null;
  }
  if (damage.size === 0) return;
  for (const unit of state.units) unit.hitPoints -= damage.get(unit.id) ?? 0;
  state.units = state.units.filter((unit) => unit.hitPoints > 0);
}
