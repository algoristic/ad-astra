import type { P1State } from '../../schemas/p1-state';
import { HALF } from '../../sim/math';
import type { PhaseContext, PhaseEnterInput } from '../phase-module';
import { createFood } from './food';
import { createZones } from './map';
import type { P1Rules } from './rules';

/** Start state of phase 1, generated from seed, run world and content (AD-8, AD-9). */
export function enterP1(input: PhaseEnterInput<P1Rules, null>, ctx: PhaseContext): P1State {
  const { rules } = input;
  const zones = createZones(rules, ctx);
  const start = { x: rules.map.width * HALF, y: rules.map.height * HALF };
  const cell = {
    id: ctx.ids.next(),
    position: { ...start },
    prevPosition: { ...start },
    velocity: { x: 0, y: 0 },
    heading: 0,
    prevHeading: 0,
    angularVelocity: 0,
    energy: rules.energyStart,
  };
  const food = Array.from({ length: rules.foodCount }, () => createFood(rules, ctx));
  return {
    map: { width: rules.map.width, height: rules.map.height, zones },
    cell,
    input: { thrust: 0, turn: 0, steerDirection: null },
    food,
    generation: 1,
  };
}
