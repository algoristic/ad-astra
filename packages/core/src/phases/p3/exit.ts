import type { ChronicleEntry, Species } from '../../schemas/species';
import type { P3State } from '../../schemas/p3-state';
import { cloneJson } from '../../sim/clone';
import { SECONDS_PER_TICK } from '../../sim/ticks';
import { departureSource } from '../../species/chronicle';
import { addBasePoints, lockAxis, valuesFocus } from '../../species/species';
import { assignVerbSet } from '../../species/verb-set';
import type { P3P4aCarryover } from '../../transitions/p3-p4a';
import type { PhaseExitInput, PhaseExitOutput } from '../phase-module';
import type { P3Rules } from './rules';

/**
 * Departure 3→4a (AD-8), pure: locks the values axis at the focus of the values points (on a tie
 * at the player's choice), credits the base points, assigns the verb set through `assignVerbSet`,
 * records the verb-set factors and the time spent in phase 3 ("Die Welt wartet nicht", effect from
 * E5) in the chronicle, and hands over the grey carryover. The inputs stay unchanged.
 */
export function exitP3(input: PhaseExitInput<P3State, P3Rules>): PhaseExitOutput<P3P4aCarryover> {
  const species = cloneJson<Species>(input.species);
  const runWorld = cloneJson(input.runWorld);
  const focus = valuesFocus(species) ?? input.choices.valuesChoice;
  if (!focus) throw new Error('a values tie needs the valuesChoice');
  const communication = species.axes.communication.value;
  if (communication === null) throw new Error('communication is locked at 2→3');

  species.axes.values.value = focus;
  lockAxis(species, 'values');
  addBasePoints(species, input.choices);
  const { verbSet, factors } = assignVerbSet({
    communication,
    valuesFocus: focus,
    bioforms: false,
  });
  species.verbSet = verbSet;

  const source = departureSource('p3');
  const verbSetFactors: ChronicleEntry = {
    phase: 'p3',
    category: 'verbSetFactors',
    key: 'chronicle.verbSetFactors',
    params: {
      communication: factors.communication,
      valuesFocus: factors.valuesFocus,
      bioforms: String(factors.bioforms),
      verbSet,
    },
    source,
  };
  const worldMovesOn: ChronicleEntry = {
    phase: 'p3',
    category: 'worldMovesOn',
    key: 'chronicle.worldMovesOn',
    params: { seconds: Math.round(input.state.elapsedTicks * SECONDS_PER_TICK) },
    source: { kind: 'worldMovesOn', id: 'p3-dwell-time' },
  };
  species.chronicle.push(verbSetFactors, worldMovesOn);
  return { species, runWorld, carryover: { material: 0 } };
}
