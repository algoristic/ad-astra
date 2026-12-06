import { describe, expect, it } from 'vitest';
import type { ChronicleEntry } from '@ad-astra/core';
import { chronicleLine } from '../src/texts/de/chronicle';

const entry = (
  category: ChronicleEntry['category'],
  params: ChronicleEntry['params'],
): ChronicleEntry => ({
  phase: 'p1',
  category,
  key: `chronicle.${category}`,
  params,
  source: { kind: 'departure', id: 'p1-p2' },
});

describe('raw chronicle lines (R12)', () => {
  it('shows the locked axis and the body in German', () => {
    expect(chronicleLine(entry('axis', { axis: 'bodyPlan', value: 'segmented' }))).toBe(
      'Körperbau festgeschrieben: gegliedert',
    );
    expect(
      chronicleLine(entry('body', { parts: 'flagellum:2,mouth-filter:1', complexity: 3 })),
    ).toBe('Körper: Geißel 2, Mund: Filter 1 (Komplexität 3)');
  });

  it('shows base and inclination points', () => {
    const line = chronicleLine(
      entry('values', {
        militaryBase: 3,
        militaryInclination: 1,
        economyBase: 2,
        economyInclination: 0,
      }),
    );
    expect(line).toBe(
      'Werte: Militär 3 Grund- + 1 Neigungspunkte, Wirtschaft 2 Grund- + 0 Neigungspunkte',
    );
  });

  it('shows the verb-set factors and falls back to the key for unknown entries', () => {
    expect(
      chronicleLine(
        entry('verbSetFactors', {
          communication: 'acoustic',
          valuesFocus: 'military',
          bioforms: 'false',
          verbSet: 'base',
        }),
      ),
    ).toBe('Verb-Set Basis aus Kommunikation akustisch, Werte-Schwerpunkt Militär, Bioformen nein');
    expect(chronicleLine({ ...entry('body', {}), key: 'chronicle.unknown' })).toBe(
      'chronicle.unknown',
    );
  });
});
