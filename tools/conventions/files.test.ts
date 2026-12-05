import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from 'prettier';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../..', import.meta.url));

const SKIPPED = new Set([
  '.git',
  'node_modules',
  'dist',
  '.angular',
  '_bmad',
  '_bmad-output',
  '.claude',
  'test-results',
  'playwright-report',
]);
/** Names fixed by tools or conventions outside this repo. */
const ALLOWED = new Set(['README.md']);

/** kebab-case with optional leading dot and dotted extensions, e.g. `p1-start-values.json`. */
export function isKebabName(name: string): boolean {
  return (
    ALLOWED.has(name) || /^\.?[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(name)
  );
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIPPED.has(entry.name)) return [];
    const path = join(dir, entry.name);
    return entry.isDirectory() ? [path, ...walk(path)] : [path];
  });
}

const readJson = (file: string): Record<string, unknown> =>
  JSON.parse(readFileSync(join(root, file), 'utf8')) as Record<string, unknown>;

describe('file names (Dateinamen)', () => {
  it('every file and folder in the repo is kebab-case, including JSON and other non-TS files', () => {
    const offenders = walk(root)
      .map((path) => relative(root, path))
      .filter((path) => !isKebabName(path.split(/[\\/]/).at(-1) ?? ''));
    expect(offenders).toEqual([]);
  });

  it('rejects names that are not kebab-case', () => {
    for (const name of ['BadName.json', 'p1StartValues.json', 'run_world.json', 'Parts.JSON']) {
      expect(isKebabName(name), name).toBe(false);
    }
    for (const name of ['parts.json', 'p1-start-values.json', '.nvmrc', 'tsconfig.app.json']) {
      expect(isKebabName(name), name).toBe(true);
    }
  });
});

describe('formatting and strict types', () => {
  it('prettier rejects unformatted code', async () => {
    const options = { ...(await prettier.resolveConfig(join(root, 'x.ts'))), parser: 'typescript' };
    expect(await prettier.check('const a = {b:1}\n', options)).toBe(false);
    expect(await prettier.check('const a = { b: 1 };\n', options)).toBe(true);
  });

  it('tsconfig.base.json is strict with unchecked index access', () => {
    const options = readJson('tsconfig.base.json')['compilerOptions'] as Record<string, unknown>;
    expect(options['strict']).toBe(true);
    expect(options['noUncheckedIndexedAccess']).toBe(true);
  });

  it('every package tsconfig extends the base and does not weaken it', () => {
    for (const file of [
      'tsconfig.json',
      'packages/core/tsconfig.json',
      'packages/core/tsconfig.test.json',
      'packages/content/tsconfig.json',
      'packages/render/tsconfig.json',
      'packages/app/tsconfig.json',
    ]) {
      const config = readJson(file);
      expect(config['extends'], file).toMatch(/tsconfig\.base\.json$/);
      const options = (config['compilerOptions'] ?? {}) as Record<string, unknown>;
      expect(options['strict'], file).not.toBe(false);
      expect(options['noUncheckedIndexedAccess'], file).not.toBe(false);
    }
  });

  it('core is typed without DOM (Paketgrenzen)', () => {
    const options = readJson('packages/core/tsconfig.json')['compilerOptions'] as {
      lib: string[];
    };
    expect(options.lib.some((lib) => lib.toLowerCase().startsWith('dom'))).toBe(false);
  });
});
