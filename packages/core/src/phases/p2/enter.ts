import type { P2State } from '../../schemas/p2-state';
import { HALF } from '../../sim/math';
import type { P1P2Carryover } from '../../transitions/p1-p2';
import type { PhaseContext, PhaseEnterInput } from '../phase-module';
import type { P2Rules } from './rules';

/** Start state of phase 2 from seed, carryover and content (AD-8, AD-9). */
export function enterP2(
  input: PhaseEnterInput<P2Rules, P1P2Carryover>,
  ctx: PhaseContext,
): P2State {
  const { rules, carryover } = input;
  const start = { x: rules.map.width * HALF, y: rules.map.height * HALF };
  const leader = {
    id: ctx.ids.next(),
    position: { ...start },
    prevPosition: { ...start },
    heading: 0,
    prevHeading: 0,
  };
  const random = ctx.random('p2.map');
  const animals = Array.from({ length: rules.wildlifeCount }, () => {
    const position = { x: random.range(0, rules.map.width), y: random.range(0, rules.map.height) };
    return { id: ctx.ids.next(), position, prevPosition: { ...position }, joined: false };
  });
  return {
    map: { ...rules.map },
    leader,
    input: { thrust: 0, turn: 0, steerDirection: null },
    animals,
    group: [],
    bonusPartLevels: carryover.bonusPartLevels,
  };
}
