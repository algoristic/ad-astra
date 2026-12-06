import type { P3Command } from '../../schemas/commands';
import type { P3Content } from '../../schemas/content/p3-content';
import type { P3State } from '../../schemas/p3-state';
import type { P2P3Carryover } from '../../transitions/p2-p3';
import type { P3P4aCarryover } from '../../transitions/p3-p4a';
import type { PhaseModule } from '../phase-module';
import { rivalAi } from './ai';
import { fight } from './combat';
import { dispatchP3 } from './commands';
import { departureP3 } from './departure';
import { enterP3 } from './enter';
import { exitP3 } from './exit';
import { createP3Rules } from './rules';
import type { P3Rules } from './rules';
import { holdSettlements } from './settlements';
import { viewP3 } from './snapshot';
import type { P3View } from './snapshot';

type P3ModuleBase = PhaseModule<
  'p3',
  P3Content,
  P3Rules,
  P2P3Carryover,
  P3State,
  P3Command,
  P3View,
  P3P4aCarryover
>;
/** Phase 3 always has its rival AI and an `exit` (departure 3→4a). */
export type P3Module = P3ModuleBase & Required<Pick<P3ModuleBase, 'ai' | 'exit'>>;

/** Phase 3, grey: warriors, melee, a rival that attacks, age-up, takeover by holding, departure. */
export const p3Module: P3Module = {
  id: 'p3',
  createRules: createP3Rules,
  enter: enterP3,
  tick(state, rules) {
    if (state.outcome === 'lost') return;
    state.elapsedTicks += 1;
    fight(state, rules);
    holdSettlements(state, rules);
  },
  dispatch: dispatchP3,
  view: viewP3,
  departure: departureP3,
  exit: exitP3,
  ai: rivalAi,
};

export type { P3Rules, P3View };
