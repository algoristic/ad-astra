import type { P2State } from '../../schemas/p2-state';
import { groupSize } from './movement';
import type { P2Rules } from './rules';

/** What phase 2 shows; a view of the state without copying (grey phase 2 sees everything). */
export function viewP2(state: P2State, rules: P2Rules) {
  return {
    leader: state.leader,
    animals: state.animals,
    mapSize: { width: state.map.width, height: state.map.height },
    groupSize: groupSize(state),
    minGroupSize: rules.departure.minGroupSize,
    bonusPartLevels: state.bonusPartLevels,
  };
}

export type P2View = ReturnType<typeof viewP2>;
