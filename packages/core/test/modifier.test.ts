import { describe, expect, it } from 'vitest';
import { effectiveValue, isChronicleOnly, modifierSchema, upsertModifier } from '../src/index';
import type { Modifier } from '../src/index';

const flagellum = { kind: 'part', id: 'flagellum' } as const;

describe('effectiveValue (AD-10)', () => {
  it('computes (base + Σadd) × (1 + Σpct) with mixed add and pct', () => {
    const modifiers: Modifier[] = [
      { target: 'p1.thrust', kind: 'add', value: 30, source: flagellum },
      { target: 'p1.thrust', kind: 'pct', value: 0.15, source: { kind: 'part', id: 'fin' } },
      { target: 'p1.thrust', kind: 'pct', value: -0.05, source: { kind: 'bodyPlan', id: 'x' } },
      { target: 'p1.drag', kind: 'add', value: 99, source: flagellum },
    ];
    expect(effectiveValue(420, modifiers, 'p1.thrust')).toBeCloseTo((420 + 30) * 1.1, 10);
    expect(effectiveValue(1.6, modifiers, 'p1.turnRate')).toBe(1.6);
  });

  it('adds up several levels of one source in one modifier', () => {
    const modifiers: Modifier[] = [];
    for (let level = 0; level < 3; level += 1) {
      upsertModifier(modifiers, {
        target: 'p1.thrust',
        kind: 'pct',
        value: 0.15,
        source: flagellum,
      });
    }
    expect(modifiers).toHaveLength(1);
    expect(modifiers[0]?.value).toBeCloseTo(0.45, 10);
    expect(effectiveValue(100, modifiers, 'p1.thrust')).toBeCloseTo(145, 10);
  });

  it('keeps separate modifiers per source and target', () => {
    const modifiers: Modifier[] = [];
    upsertModifier(modifiers, { target: 'p1.thrust', kind: 'add', value: 1, source: flagellum });
    upsertModifier(modifiers, { target: 'p1.maxSpeed', kind: 'add', value: 1, source: flagellum });
    upsertModifier(modifiers, {
      target: 'p1.thrust',
      kind: 'add',
      value: 1,
      source: { kind: 'part', id: 'fin' },
    });
    expect(modifiers).toHaveLength(3);
  });

  it('throws when one source mixes add and pct for the same target', () => {
    const modifiers: Modifier[] = [];
    upsertModifier(modifiers, { target: 'p1.thrust', kind: 'add', value: 1, source: flagellum });
    expect(() =>
      upsertModifier(modifiers, { target: 'p1.thrust', kind: 'pct', value: 1, source: flagellum }),
    ).toThrow();
  });

  it('marks worldMovesOn modifiers as chronicle-only', () => {
    const base = { target: 'species.x', kind: 'add', value: 1 } as const;
    expect(isChronicleOnly({ ...base, source: { kind: 'worldMovesOn', id: 'rivals-grow' } })).toBe(
      true,
    );
    expect(isChronicleOnly({ ...base, source: flagellum })).toBe(false);
  });
});

describe('modifier without source', () => {
  it('is rejected by the schema', () => {
    expect(modifierSchema.safeParse({ target: 'p1.thrust', kind: 'add', value: 1 }).success).toBe(
      false,
    );
    expect(
      modifierSchema.safeParse({ target: 'p1.thrust', kind: 'add', value: 1, source: flagellum })
        .success,
    ).toBe(true);
  });

  it('is rejected by the type check', () => {
    // @ts-expect-error a modifier must name its source (AD-10)
    const modifier: Modifier = { target: 'p1.thrust', kind: 'add', value: 1 };
    expect(modifier).toBeDefined();
  });

  it('rejects targets outside <phaseId|species>.<value>', () => {
    for (const target of ['thrust', 'p5.thrust', 'p1.Thrust', 'p1.max-speed']) {
      expect(
        modifierSchema.safeParse({ target, kind: 'add', value: 1, source: flagellum }).success,
      ).toBe(false);
    }
  });
});
