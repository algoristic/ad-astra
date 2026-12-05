import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  kebabIdSchema,
  p1ContentSchema,
  partsContentSchema,
  runWorldContentSchema,
} from '@ad-astra/core';

const root = fileURLToPath(new URL('..', import.meta.url));

/** Every content file and the schema it must satisfy. */
const schemas: Record<string, { safeParse(data: unknown): { error?: unknown } }> = {
  'run-world.json': runWorldContentSchema,
  'p1/p1-start-values.json': p1ContentSchema,
  'p1/parts.json': partsContentSchema,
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
});
