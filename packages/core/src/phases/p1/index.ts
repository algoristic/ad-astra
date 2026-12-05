import type { P1Command } from '../../schemas/commands';
import type { P1Content } from '../../schemas/content/p1-content';
import type { P1State } from '../../schemas/p1-state';
import type { PhaseModule } from '../phase-module';
import { dispatchP1 } from './commands';
import { enterP1 } from './enter';
import { eatFood } from './food';
import { moveCell } from './movement';
import { createP1Rules } from './rules';
import type { P1Rules } from './rules';
import { viewP1 } from './snapshot';
import type { P1View } from './snapshot';

export type P1Module = PhaseModule<'p1', P1Content, P1Rules, null, P1State, P1Command, P1View>;

/** Phase 1, grey: swim, eat, offspring. */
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
};

export type { P1Rules, P1View };
