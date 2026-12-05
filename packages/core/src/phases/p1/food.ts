import type { Vec2 } from '../../schemas/common';
import type { P1Food, P1State } from '../../schemas/p1-state';
import { distanceSquared } from '../../sim/math';
import type { PhaseContext } from '../phase-module';
import type { P1Rules } from './rules';

function randomPosition(rules: P1Rules, ctx: PhaseContext): Vec2 {
  const random = ctx.random('p1.food');
  return { x: random.range(0, rules.map.width), y: random.range(0, rules.map.height) };
}

export function createFood(rules: P1Rules, ctx: PhaseContext): P1Food {
  return { id: ctx.ids.next(), position: randomPosition(rules, ctx) };
}

/** The filter mouth eats on contact; eaten food grows again elsewhere, so the count stays. */
export function eatFood(state: P1State, rules: P1Rules, ctx: PhaseContext): void {
  const cell = state.cell;
  for (let i = 0; i < state.food.length; i += 1) {
    const food = state.food[i];
    if (!food || distanceSquared(food.position, cell.position) > rules.eatRadiusSquared) continue;
    cell.energy = Math.min(rules.energyMax, cell.energy + rules.foodEnergy);
    state.food[i] = createFood(rules, ctx);
  }
}
