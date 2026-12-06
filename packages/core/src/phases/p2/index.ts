import type { P2Command } from '../../schemas/commands';
import type { P2Content } from '../../schemas/content/p2-content';
import type { P2State } from '../../schemas/p2-state';
import type { P1P2Carryover } from '../../transitions/p1-p2';
import type { P2P3Carryover } from '../../transitions/p2-p3';
import type { PhaseModule } from '../phase-module';
import { dispatchP2 } from './commands';
import { departureP2 } from './departure';
import { enterP2 } from './enter';
import { exitP2 } from './exit';
import { moveGroup, moveLeader } from './movement';
import { createP2Rules } from './rules';
import type { P2Rules } from './rules';
import { viewP2 } from './snapshot';
import type { P2View } from './snapshot';

type P2ModuleBase = PhaseModule<
  'p2',
  P2Content,
  P2Rules,
  P1P2Carryover,
  P2State,
  P2Command,
  P2View,
  P2P3Carryover
>;
/** Phase 2 always has an `exit` (departure 2→3). */
export type P2Module = P2ModuleBase & Required<Pick<P2ModuleBase, 'exit'>>;

/** Phase 2, grey: walk, gather a group, choose a communication organ, departure. */
export const p2Module: P2Module = {
  id: 'p2',
  createRules: createP2Rules,
  enter: enterP2,
  tick(state, rules) {
    moveLeader(state, rules);
    moveGroup(state, rules);
  },
  dispatch: (state, command, _rules, ctx) => dispatchP2(state, command, ctx),
  view: viewP2,
  departure: departureP2,
  exit: exitP2,
};

export type { P2Rules, P2View };
