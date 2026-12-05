import type { Modifier } from '../schemas/species';

/**
 * Effective value = (base + sum of all `add`) × (1 + sum of all `pct`) (AD-10).
 * Effective values are always computed, never stored.
 */
export function effectiveValue(
  base: number,
  modifiers: readonly Readonly<Modifier>[],
  target: string,
): number {
  let add = 0;
  let pct = 0;
  for (const modifier of modifiers) {
    if (modifier.target !== target) continue;
    if (modifier.kind === 'add') add += modifier.value;
    else pct += modifier.value;
  }
  return (base + add) * (1 + pct);
}

function sameSlot(a: Readonly<Modifier>, b: Readonly<Modifier>): boolean {
  return a.target === b.target && a.source.kind === b.source.kind && a.source.id === b.source.id;
}

/**
 * Adds a modifier in place. There is one modifier per (source, target): levels and points of the
 * same source add up in it. A different `kind` for the same pair is a programming error.
 */
export function upsertModifier(modifiers: Modifier[], modifier: Readonly<Modifier>): void {
  const existing = modifiers.find((candidate) => sameSlot(candidate, modifier));
  if (!existing) {
    modifiers.push({ ...modifier, source: { ...modifier.source } });
    return;
  }
  if (existing.kind !== modifier.kind) {
    throw new Error(
      `modifier ${modifier.source.kind}:${modifier.source.id} -> ${modifier.target} mixes kinds`,
    );
  }
  existing.value += modifier.value;
}

/** Modifiers from "Die Welt wartet nicht" stay out of tooltips and only show in the chronicle. */
export function isChronicleOnly(modifier: Readonly<Modifier>): boolean {
  return modifier.source.kind === 'worldMovesOn';
}
