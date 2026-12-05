import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'core', include: ['packages/core/test/**/*.test.ts'] } },
      { test: { name: 'content', include: ['packages/content/test/**/*.test.ts'] } },
      { test: { name: 'app', include: ['packages/app/test/**/*.test.ts'] } },
      { test: { name: 'conventions', include: ['tools/conventions/**/*.test.ts'] } },
    ],
  },
});
