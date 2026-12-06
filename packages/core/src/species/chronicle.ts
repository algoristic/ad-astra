import type { ChronicleEntry, Species } from '../schemas/species';
import { complexity } from './body';
import type { Axis } from './species';

/** Phases with a departure, and the axis each departure locks (spine, *Achsen*). */
export type DeparturePhase = 'p1' | 'p2' | 'p3';

const LOCKED_AXIS: Readonly<Record<DeparturePhase, Axis>> = {
  p1: 'bodyPlan',
  p2: 'communication',
  p3: 'values',
};

const NEXT: Readonly<Record<DeparturePhase, string>> = { p1: 'p2', p2: 'p3', p3: 'p4a' };

/** Source of the entries a departure writes, e.g. `{ kind: 'departure', id: 'p1-p2' }`. */
export function departureSource(from: DeparturePhase): ChronicleEntry['source'] {
  return { kind: 'departure', id: `${from}-${NEXT[from]}` };
}

/**
 * Appends the chronicle entries of a departure (R12), as text keys with parameters: the body
 * (parts as `partId:level`, complexity), the locked axis, the inclinations, and the values and
 * ascension path points, each as they stand after the departure. Runs at every departure.
 */
export function recordDeparture(species: Species, from: DeparturePhase): void {
  const source = departureSource(from);
  const entry = (
    category: ChronicleEntry['category'],
    params: ChronicleEntry['params'],
  ): ChronicleEntry => ({
    phase: from,
    category,
    key: `chronicle.${category}`,
    params,
    source: { ...source },
  });
  const { values, ascensionPath } = species.pointPools;
  const axis = LOCKED_AXIS[from];
  species.chronicle.push(
    entry('body', {
      parts: species.body.parts.map((part) => `${part.partId}:${part.level}`).join(','),
      complexity: complexity(species),
    }),
    entry('axis', { axis, value: species.axes[axis].value ?? '' }),
    entry('inclinations', {
      military: values.military.inclinationPoints,
      economy: values.economy.inclinationPoints,
      biology: ascensionPath.biology.inclinationPoints,
      ingenuity: ascensionPath.ingenuity.inclinationPoints,
    }),
    entry('values', {
      militaryBase: values.military.basePoints,
      militaryInclination: values.military.inclinationPoints,
      economyBase: values.economy.basePoints,
      economyInclination: values.economy.inclinationPoints,
    }),
    entry('ascensionPath', {
      biologyBase: ascensionPath.biology.basePoints,
      biologyInclination: ascensionPath.biology.inclinationPoints,
      ingenuityBase: ascensionPath.ingenuity.basePoints,
      ingenuityInclination: ascensionPath.ingenuity.inclinationPoints,
    }),
  );
}
