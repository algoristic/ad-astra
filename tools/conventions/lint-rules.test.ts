import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../..', import.meta.url));
const fixture = (name: string) =>
  readFileSync(new URL(`fixtures/${name}`, import.meta.url), 'utf8');

/** One deliberate violation per row of *Durchsetzung der Konventionen* (spine). */
const violations: { row: string; fixture: string; filePath: string; rule: string }[] = [
  // Paketgrenzen (AD-1)
  {
    row: 'Paketgrenzen',
    fixture: 'core-imports-pixi.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-imports',
  },
  {
    row: 'Paketgrenzen',
    fixture: 'core-imports-angular.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-imports',
  },
  {
    row: 'Paketgrenzen',
    fixture: 'core-imports-idb.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-imports',
  },
  {
    row: 'Paketgrenzen',
    fixture: 'core-imports-package.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-imports',
  },
  {
    row: 'Paketgrenzen',
    fixture: 'deep-import.ts',
    filePath: 'packages/app/src/app/x.ts',
    rule: 'no-restricted-imports',
  },
  {
    row: 'Paketgrenzen',
    fixture: 'deep-import.ts',
    filePath: 'packages/render/src/x.ts',
    rule: 'no-restricted-imports',
  },
  {
    row: 'Paketgrenzen',
    fixture: 'relative-package-import.ts',
    filePath: 'packages/render/src/x.ts',
    rule: 'no-restricted-imports',
  },
  {
    row: 'Paketgrenzen',
    fixture: 'core-uses-window.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-globals',
  },
  {
    row: 'Paketgrenzen',
    fixture: 'core-uses-indexeddb.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-globals',
  },
  // Phasen getrennt (AD-8)
  {
    row: 'Phasen getrennt',
    fixture: 'phase-imports-phase.ts',
    filePath: 'packages/core/src/phases/p1/x.ts',
    rule: 'no-restricted-imports',
  },
  {
    row: 'Phasen getrennt',
    fixture: 'phase-imports-phase.ts',
    filePath: 'packages/render/src/p1/x.ts',
    rule: 'no-restricted-imports',
  },
  {
    row: 'Phasen getrennt',
    fixture: 'phase-imports-phase.ts',
    filePath: 'packages/app/src/app/phases/p1/x.ts',
    rule: 'no-restricted-imports',
  },
  // Zufall und Zeit (AD-3, AD-9)
  {
    row: 'Zufall und Zeit',
    fixture: 'math-random.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-properties',
  },
  {
    row: 'Zufall und Zeit',
    fixture: 'date-now.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-globals',
  },
  {
    row: 'Zufall und Zeit',
    fixture: 'performance-now.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-globals',
  },
  {
    row: 'Zufall und Zeit',
    fixture: 'set-timeout.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-globals',
  },
  {
    row: 'Zufall und Zeit',
    fixture: 'render-request-animation-frame.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-restricted-globals',
  },
  // Fehler und Logging
  {
    row: 'Logging',
    fixture: 'console-log.ts',
    filePath: 'packages/core/src/sim/x.ts',
    rule: 'no-console',
  },
  // Eine Spielschleife (AD-13)
  {
    row: 'Eine Spielschleife',
    fixture: 'render-request-animation-frame.ts',
    filePath: 'packages/render/src/p1/x.ts',
    rule: 'no-restricted-globals',
  },
  {
    row: 'Eine Spielschleife',
    fixture: 'render-imports-ticker.ts',
    filePath: 'packages/render/src/x.ts',
    rule: 'no-restricted-imports',
  },
  {
    row: 'Eine Spielschleife',
    fixture: 'render-uses-ticker.ts',
    filePath: 'packages/render/src/x.ts',
    rule: 'no-restricted-syntax',
  },
  // Keine Startwerte im Code (AD-11)
  {
    row: 'Keine Startwerte',
    fixture: 'start-value-in-phase.ts',
    filePath: 'packages/core/src/phases/p1/x.ts',
    rule: 'no-restricted-syntax',
  },
  {
    row: 'Keine Startwerte',
    fixture: 'start-value-decimal.ts',
    filePath: 'packages/core/src/phases/p1/x.ts',
    rule: 'no-restricted-syntax',
  },
  // Dateinamen
  {
    row: 'Dateinamen',
    fixture: 'any-file.ts',
    filePath: 'packages/core/src/sim/BadName.ts',
    rule: 'check-file/filename-naming-convention',
  },
  {
    row: 'Dateinamen',
    fixture: 'any-file.ts',
    filePath: 'packages/app/src/app/inputController.ts',
    rule: 'check-file/filename-naming-convention',
  },
  {
    row: 'Dateinamen',
    fixture: 'any-file.ts',
    filePath: 'packages/core/src/RunWorld/x.ts',
    rule: 'check-file/folder-naming-convention',
  },
  // Typen aus Schemas
  {
    row: 'Typen aus Schemas',
    fixture: 'schema-interface.ts',
    filePath: 'packages/core/src/schemas/x.ts',
    rule: 'no-restricted-syntax',
  },
  {
    row: 'Typen aus Schemas',
    fixture: 'schema-type-alias.ts',
    filePath: 'packages/core/src/schemas/content/x.ts',
    rule: 'no-restricted-syntax',
  },
];

/** Compliant counterparts: the rules must not fire on them. */
const allowed: { fixture: string; filePath: string }[] = [
  { fixture: 'allowed-phase-literals.ts', filePath: 'packages/core/src/phases/p1/x.ts' },
  { fixture: 'allowed-schema-infer.ts', filePath: 'packages/core/src/schemas/x.ts' },
  { fixture: 'start-value-in-phase.ts', filePath: 'packages/core/src/sim/x.ts' },
  { fixture: 'date-now.ts', filePath: 'packages/app/src/app/x.ts' },
  { fixture: 'render-imports-ticker.ts', filePath: 'packages/app/src/app/x.ts' },
  { fixture: 'core-imports-pixi.ts', filePath: 'packages/render/src/p1/x.ts' },
];

const eslint = new ESLint({ cwd: root });

async function lint(name: string, filePath: string) {
  const [result] = await eslint.lintText(fixture(name), { filePath: `${root}${filePath}` });
  if (!result) throw new Error('no lint result');
  return result.messages;
}

describe('lint rules of the conventions', () => {
  it.each(violations)(
    '$row: $fixture in $filePath reports $rule',
    async ({ fixture, filePath, rule }) => {
      const messages = await lint(fixture, filePath);
      expect(messages.length).toBeGreaterThan(0);
      expect(messages.map((m) => [m.ruleId, m.severity])).toEqual(messages.map(() => [rule, 2]));
    },
  );

  it.each(allowed)('$fixture in $filePath passes', async ({ fixture, filePath }) => {
    expect(await lint(fixture, filePath)).toEqual([]);
  });
});
