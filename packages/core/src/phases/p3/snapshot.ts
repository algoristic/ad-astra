import type { P3State } from '../../schemas/p3-state';
import { SECONDS_PER_TICK } from '../../sim/ticks';
import type { P3Rules } from './rules';

/** What phase 3 shows; a view of the state without copying (grey phase 3 sees everything). */
export function viewP3(state: P3State, rules: P3Rules) {
  const index = rules.ages.indexOf(state.age);
  return {
    units: state.units,
    home: state.home,
    rival: state.rival,
    mapSize: { width: state.map.width, height: state.map.height },
    age: state.age,
    nextAge: rules.ages[index + 1] ?? null,
    ageUpPoints: rules.ageUpPoints,
    gatherers: state.gatherers,
    outcome: state.outcome,
    elapsedSeconds: state.elapsedTicks * SECONDS_PER_TICK,
    takeoverRadius: Math.sqrt(rules.takeoverRadiusSquared),
    maxHitPoints: rules.warrior.hitPoints,
  };
}

export type P3View = ReturnType<typeof viewP3>;
