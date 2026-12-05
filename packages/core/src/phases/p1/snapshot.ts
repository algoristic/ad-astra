import type { P1State } from '../../schemas/p1-state';
import type { P1Rules } from './rules';

/** What phase 1 shows; a view of the state without copying (grey phase 1 sees everything). */
export function viewP1(state: P1State, rules: P1Rules) {
  return {
    cell: state.cell,
    food: state.food,
    zones: state.map.zones,
    mapSize: { width: state.map.width, height: state.map.height },
    generation: state.generation,
    energyMax: rules.energyMax,
    canSpawnOffspring: state.cell.energy >= rules.offspringThreshold,
  };
}

export type P1View = ReturnType<typeof viewP1>;
