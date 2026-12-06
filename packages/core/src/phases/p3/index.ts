import type { P3Command } from '../../schemas/commands';
import type { P3Content } from '../../schemas/content/p3-content';
import type { P3State } from '../../schemas/p3-state';
import type { P2P3Carryover } from '../../transitions/p2-p3';
import type { PhaseModule } from '../phase-module';
import { rivalAi } from './ai';
import { fight } from './combat';
import { dispatchP3 } from './commands';
import { enterP3 } from './enter';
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
  P3View
>;
/** Phase 3 always has its rival AI; the departure 3→4a comes with Story 1.3. */
export type P3Module = P3ModuleBase & Required<Pick<P3ModuleBase, 'ai'>>;

/** Phase 3, grey: warriors, melee, a rival that attacks, age-up, takeover by holding. */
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
  departure: () => ({ ready: false, reason: 'p3.departure.unavailable' }),
  ai: rivalAi,
};

export type { P3Rules, P3View };
