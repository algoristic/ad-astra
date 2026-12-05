import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

/** Smoke test against the production build served under the Pages base path `/ad-astra/`. */
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/ad-astra/`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `node tools/static-server.mjs ${PORT}`,
    url: `http://localhost:${PORT}/ad-astra/`,
    reuseExistingServer: !process.env['CI'],
  },
});
