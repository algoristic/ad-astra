import type { P4aCommand } from '../../schemas/commands';
import type { P4aContent } from '../../schemas/content/p4a-content';
import type { P4aState } from '../../schemas/p4a-state';
import type { P3P4aCarryover } from '../../transitions/p3-p4a';
import type { PhaseModule } from '../phase-module';
import { antagonistAi } from './ai';
import { dispatchP4a } from './commands';
import { runEconomy } from './economy';
import { enterP4a } from './enter';
import { arriveFleets } from './fleets';
import { resolveInvasions } from './invasion';
import { createP4aRules } from './rules';
import type { P4aRules } from './rules';
import { viewP4a } from './snapshot';
import type { P4aView } from './snapshot';

type P4aModuleBase = PhaseModule<
  'p4a',
  P4aContent,
  P4aRules,
  P3P4aCarryover,
  P4aState,
  P4aCommand,
  P4aView
>;
/** Phase 4a always has its antagonist AI; it has no departure in the MVP. */
export type P4aModule = P4aModuleBase & Required<Pick<P4aModuleBase, 'ai'>>;

/**
 * Phase 4a, grey: material, ships, fleets, invasion by auto-combat, an antagonist that builds and
 * attacks; taking its home world is the MVP win, losing the own home world the defeat.
 */
export const p4aModule: P4aModule = {
  id: 'p4a',
  createRules: createP4aRules,
  enter: enterP4a,
  tick(state, rules, ctx) {
    if (state.outcome !== 'running') return;
    state.elapsedTicks += 1;
    runEconomy(state, rules, ctx);
    arriveFleets(state);
    resolveInvasions(state, rules, ctx);
  },
  dispatch: dispatchP4a,
  view: viewP4a,
  departure: () => ({ ready: false, reason: 'p4a.departure.none' }),
  ai: antagonistAi,
};

export { autoCombat, combatStrength } from './auto-combat';
export type { CombatResult, CombatSide } from './auto-combat';
export type { P4aRules, P4aView };
