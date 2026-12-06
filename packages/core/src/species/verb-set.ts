import type { Communication, Values, VerbSet } from '../schemas/species';

/** What the verb-set assignment reads (M9): communication, values focus, bioforms. */
export interface VerbSetFactors {
  readonly communication: Communication;
  readonly valuesFocus: Values;
  readonly bioforms: boolean;
}

/**
 * Verb-set assignment (M9, contract index) as a pure function, also callable for "Andere Weichen".
 * Placeholder of E1: every species gets the base verb set; E4 completes the assignment (swarm,
 * traders) behind the same signature.
 */
export function assignVerbSet(factors: Readonly<VerbSetFactors>): {
  verbSet: VerbSet;
  factors: VerbSetFactors;
} {
  return { verbSet: 'base', factors: { ...factors } };
}
