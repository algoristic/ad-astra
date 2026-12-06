import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  kebabIdSchema,
  optionsContentSchema,
  p1ContentSchema,
  p2ContentSchema,
  p3ContentSchema,
  p4aContentSchema,
  partsContentSchema,
  runWorldContentSchema,
} from '@ad-astra/core';

const root = fileURLToPath(new URL('..', import.meta.url));

/** Every content file and the schema it must satisfy. */
const schemas: Record<string, { safeParse(data: unknown): { error?: unknown } }> = {
  'run-world.json': runWorldContentSchema,
  'options.json': optionsContentSchema,
  'p1/p1-start-values.json': p1ContentSchema,
  'p1/parts.json': partsContentSchema,
  'p2/p2-start-values.json': p2ContentSchema,
  'p3/p3-start-values.json': p3ContentSchema,
  'p4a/p4a-start-values.json': p4aContentSchema,
};

function jsonFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name === 'test') return [];
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return jsonFiles(path);
    const isContent =
      entry.name.endsWith('.json') && !/^(package|tsconfig)\.json$/.test(entry.name);
    return isContent ? [path] : [];
  });
}

const read = (file: string): unknown => JSON.parse(readFileSync(join(root, file), 'utf8'));

describe('content', () => {
  it('has a schema for every JSON file', () => {
    const files = jsonFiles(root).map((path) => relative(root, path).replaceAll('\\', '/'));
    expect(files.sort()).toEqual(Object.keys(schemas).sort());
  });

  it.each(Object.entries(schemas))('%s matches its schema', (file, schema) => {
    const result = schema.safeParse(read(file));
    expect(result.error).toBeUndefined();
  });

  it('start body uses known parts within their max level', () => {
    const p1 = p1ContentSchema.parse(read('p1/p1-start-values.json'));
    const parts = partsContentSchema.parse(read('p1/parts.json'));
    for (const startPart of p1.startBody) {
      const part = parts.find((candidate) => candidate.id === startPart.partId);
      expect(part, startPart.partId).toBeDefined();
      expect(startPart.level).toBeLessThanOrEqual(part?.maxLevel ?? 0);
    }
  });

  it('rejects content ids that are not kebab-case', () => {
    expect(kebabIdSchema.safeParse('mouthFilter').success).toBe(false);
    expect(
      partsContentSchema.safeParse([{ id: 'Mouth_Filter', partType: 'mouth', maxLevel: 1 }])
        .success,
    ).toBe(false);
  });

  it('rejects a start value missing from the content', () => {
    const p1 = read('p1/p1-start-values.json') as { movement: Record<string, unknown> };
    delete p1.movement['drag'];
    expect(p1ContentSchema.safeParse(p1).success).toBe(false);
  });

  it('the start body needs one editor level to meet the grey departure condition of phase 1', () => {
    const p1 = p1ContentSchema.parse(read('p1/p1-start-values.json'));
    const complexity = p1.startBody.reduce((sum, part) => sum + part.level, 0);
    expect(p1.departure.minComplexity).toBe(complexity + 1);
  });

  it('phase 3 has a rival in the run world and more than one age', () => {
    const runWorld = runWorldContentSchema.parse(read('run-world.json'));
    const p3 = p3ContentSchema.parse(read('p3/p3-start-values.json'));
    expect(runWorld.rivalCount).toBeGreaterThanOrEqual(1);
    expect(p3.ageUp.ages.length).toBeGreaterThan(1);
  });

  it('phase 3 ends in the age city, so a values tie (4:4) is reachable before 3→4a', () => {
    const p3 = p3ContentSchema.parse(read('p3/p3-start-values.json'));
    expect(p3.ageUp.ages).toEqual(['tribe', 'village', 'city']);
    // 2 values points from 2→3 plus the points of every age-up; an even sum allows a tie.
    const values = 2 + p3.ageUp.points * (p3.ageUp.ages.length - 1);
    expect(values % 2).toBe(0);
  });

  it('phase 4a has the grey start values of the plan', () => {
    const p4a = p4aContentSchema.parse(read('p4a/p4a-start-values.json'));
    const { home, antagonistHome } = p4a.worlds;
    const travelSeconds =
      Math.hypot(antagonistHome.x - home.x, antagonistHome.y - home.y) / p4a.fleet.speed;
    expect(travelSeconds).toBeCloseTo(30, 6);
    expect(travelSeconds).toBeLessThanOrEqual(p4a.supply.rangeSeconds);
    expect(p4a.antagonist.startShips).toBe(3);
    expect(p4a.combat.randomFactor).toEqual({ min: 0.9, max: 1.1 });
    expect(
      p4aContentSchema.safeParse({
        ...p4a,
        combat: { ...p4a.combat, randomFactor: { min: 2, max: 1 } },
      }).success,
    ).toBe(false);
  });

  it('options list unlocks for phases 2, 3 and 4a as text keys', () => {
    const options = optionsContentSchema.parse(read('options.json'));
    expect(options.phases.p2?.unlocks.length).toBeGreaterThan(0);
    expect(options.phases.p3?.unlocks.length).toBeGreaterThan(0);
    expect(options.phases.p4a?.unlocks.length).toBeGreaterThan(0);
    expect(
      optionsContentSchema.safeParse({ ...options, phases: { p2: { unlocks: ['Land!'] } } })
        .success,
    ).toBe(false);
  });
});
