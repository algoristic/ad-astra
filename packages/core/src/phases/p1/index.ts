import type { P1Command } from '../../schemas/commands';
import type { P1Content } from '../../schemas/content/p1-content';
import type { P1State } from '../../schemas/p1-state';
import type { P1P2Carryover } from '../../transitions/p1-p2';
import type { PhaseModule } from '../phase-module';
import { dispatchP1 } from './commands';
import { departureP1 } from './departure';
import { enterP1 } from './enter';
import { exitP1 } from './exit';
import { eatFood } from './food';
import { moveCell } from './movement';
import { createP1Rules } from './rules';
import type { P1Rules } from './rules';
import { viewP1 } from './snapshot';
import type { P1View } from './snapshot';

type P1ModuleBase = PhaseModule<
  'p1',
  P1Content,
  P1Rules,
  null,
  P1State,
  P1Command,
  P1View,
  P1P2Carryover
>;
/** Phase 1 always has an `exit` (departure 1→2). */
export type P1Module = P1ModuleBase & Required<Pick<P1ModuleBase, 'exit'>>;

/** Phase 1, grey: swim, eat, offspring, departure. */
export const p1Module: P1Module = {
  id: 'p1',
  createRules: createP1Rules,
  enter: enterP1,
  tick(state, rules, ctx) {
    moveCell(state, rules);
    eatFood(state, rules, ctx);
  },
  dispatch: (state, command, rules) => dispatchP1(state, command, rules),
  view: viewP1,
  departure: (_state, species, rules) => departureP1(species, rules),
  exit: exitP1,
};

export type { P1Rules, P1View };
