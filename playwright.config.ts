import { defineConfig } from '@playwright/test';

// Browser-level acceptance tests and E2E user-workflow tests (see docs/TESTING.md).
// The global setup builds every output once per run; tests then serve or open
// those builds themselves, so each test fails independently with a clear reason.
export default defineConfig({
  globalSetup: './tests/support/global-setup.ts',
  outputDir: 'test-results',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    browserName: 'chromium',
    trace: 'off',
  },
  projects: [
    { name: 'acceptance', testDir: 'tests/acceptance', testMatch: '**/*.spec.ts' },
    { name: 'e2e', testDir: 'tests/e2e', testMatch: '**/*.spec.ts' },
  ],
});
