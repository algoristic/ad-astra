// Lint rules secure the conventions of the architecture spine (*Durchsetzung der Konventionen*).
// tools/conventions/lint-rules.test.ts proves every rule with a deliberate violation.
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import checkFile from 'eslint-plugin-check-file';
import tseslint from 'typescript-eslint';

const PHASES = ['p1', 'p2', 'p3', 'p4a'];
const TS = '**/*.ts';

/** Paketgrenzen (AD-1): other packages only through their public entry points. */
const boundaryPatterns = [
  {
    group: ['@ad-astra/*/src', '@ad-astra/*/src/**'],
    message: 'Import other packages only through their public entry points (AD-1).',
  },
  {
    regex: '^(?:\\.\\./)+(?:packages/)?(?:core|content|render|app|mcp-editor)/(?:src|test)(?:/|$)',
    message: 'No relative imports into a neighbouring package (AD-1).',
  },
];

/** `core` imports no other package, no renderer, no UI framework and no browser storage (AD-1). */
const corePatterns = [
  {
    group: [
      '@ad-astra/*',
      '@ad-astra/**',
      'pixi.js',
      'pixi.js/**',
      '@angular/*',
      '@angular/**',
      'idb',
    ],
    message: 'core imports no other package, no renderer, no UI and no browser storage (AD-1).',
  },
];

/** Eine Spielschleife (AD-13): render modules have no ticker of their own. */
const renderPaths = [
  {
    name: 'pixi.js',
    importNames: ['Ticker'],
    message: 'Render modules have no clock; the app owns the only loop (AD-13).',
  },
];

/** Phasen getrennt (AD-8): a phase module never imports another phase module. */
const phasePattern = (phase) => ({
  regex: `(?:^|/)(?:${PHASES.filter((other) => other !== phase).join('|')})(?:/|$)`,
  message: `Phase ${phase} must not import another phase (AD-8); use the carryover contracts in transitions/.`,
});

const restrictImports = ({ patterns = [], paths = [] } = {}) => [
  'error',
  { paths, patterns: [...boundaryPatterns, ...patterns] },
];

const PACKAGE_RULES = {
  core: { patterns: corePatterns },
  content: {},
  render: { paths: renderPaths },
  app: {},
};

const PHASE_FOLDERS = {
  core: (phase) => `packages/core/src/phases/${phase}/**/*.ts`,
  render: (phase) => `packages/render/src/${phase}/**/*.ts`,
  app: (phase) => `packages/app/src/app/phases/${phase}/**/*.ts`,
};

const browserGlobals = ['window', 'document', 'localStorage', 'indexedDB', 'navigator'].map(
  (name) => ({ name, message: 'core runs without a browser (AD-1).' }),
);
const timeGlobals = [
  'Date',
  'performance',
  'setTimeout',
  'setInterval',
  'requestAnimationFrame',
].map((name) => ({ name, message: 'Time and frames never flow into the simulation (AD-3).' }));

export default defineConfig([
  globalIgnores([
    '**/node_modules/',
    '**/dist/',
    '**/.angular/',
    '_bmad/',
    '_bmad-output/',
    '.claude/',
    'test-results/',
    'playwright-report/',
    'tools/conventions/fixtures/',
  ]),

  js.configs.recommended,
  tseslint.configs.recommended,

  {
    files: ['**/*.{js,mjs}'],
    languageOptions: {
      globals: { process: 'readonly', console: 'readonly', URL: 'readonly' },
    },
  },

  // Paketgrenzen for every package.
  ...Object.entries(PACKAGE_RULES).map(([name, rules]) => ({
    files: [`packages/${name}/${TS}`],
    rules: { 'no-restricted-imports': restrictImports(rules) },
  })),

  // Phasen getrennt: per package and phase, together with the package's own boundaries.
  ...Object.entries(PHASE_FOLDERS).flatMap(([name, folder]) =>
    PHASES.map((phase) => ({
      files: [folder(phase)],
      rules: {
        'no-restricted-imports': restrictImports({
          ...PACKAGE_RULES[name],
          patterns: [...(PACKAGE_RULES[name].patterns ?? []), phasePattern(phase)],
        }),
      },
    })),
  ),

  // core: no browser, no time, no Math.random, no console (AD-1, AD-3, AD-9).
  {
    files: [`packages/core/${TS}`],
    rules: {
      'no-restricted-globals': ['error', ...browserGlobals, ...timeGlobals],
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: 'Random numbers come from the seeded stream of the subsystem (AD-9).',
        },
      ],
      'no-console': 'error',
    },
  },

  // Keine Startwerte im Code (AD-11): only 0, 1 and -1 as number literals in phase modules.
  {
    files: [`packages/core/src/phases/${TS}`],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[raw=/^(?!(?:0|1)$)[0-9.]/]',
          message: 'Start values belong in packages/content, not in code (AD-11).',
        },
      ],
    },
  },

  // Typen aus Schemas: contract types only as z.infer.
  {
    files: [`packages/core/src/schemas/${TS}`],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'TSInterfaceDeclaration',
          message: 'Contract types come from the zod schemas via z.infer.',
        },
        {
          selector:
            "TSTypeAliasDeclaration:not([typeAnnotation.type='TSTypeReference'][typeAnnotation.typeName.left.name='z'][typeAnnotation.typeName.right.name='infer'])",
          message: 'Contract types come from the zod schemas via z.infer.',
        },
      ],
    },
  },

  // Eine Spielschleife (AD-13): no requestAnimationFrame and no ticker in render.
  {
    files: [`packages/render/${TS}`],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'requestAnimationFrame',
          message: 'Render modules have no clock; the app owns the only loop (AD-13).',
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[property.name='ticker']",
          message: 'Render modules have no clock; the app owns the only loop (AD-13).',
        },
      ],
    },
  },

  // Dateinamen: kebab-case for files and folders.
  {
    files: ['**/*.{ts,js,mjs}'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        { '**/*.{ts,js,mjs}': 'KEBAB_CASE' },
        { ignoreMiddleExtensions: true },
      ],
      'check-file/folder-naming-convention': [
        'error',
        { '{packages,tools,e2e}/**/': 'KEBAB_CASE' },
      ],
    },
  },

  prettier,
]);
