import path from 'node:path';
import { defineConfig } from '@playwright/test';

// Browser-level acceptance tests and E2E user-workflow tests (see docs/TESTING.md).
// The global setup builds every output once per run; tests then serve or open
// those builds themselves, so each test fails independently with a clear reason.
// BRIDGE_FAST_FAIL=1 shortens the waits, for checking that new acceptance tests fail for the right reason before a
// feature exists: a missing control then fails in 2 s instead of waiting out 10 s (or 60 s for the whole test).
const FAST = process.env.BRIDGE_FAST_FAIL === '1';

export default defineConfig({
  globalSetup: './tests/support/global-setup.ts',
  outputDir: 'test-results',
  timeout: FAST ? 20_000 : 60_000,
  expect: { timeout: FAST ? 2_000 : 10_000 },
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    browserName: 'chromium',
    trace: 'off',
    // One font on every machine, so a layout that fits here fits in CI (tests/support/fonts.conf).
    launchOptions: { env: { ...process.env, FONTCONFIG_FILE: path.resolve('tests/support/fonts.conf') } as Record<string, string> },
  },
  projects: [
    { name: 'acceptance', testDir: 'tests/acceptance', testMatch: '**/*.spec.ts' },
    { name: 'e2e', testDir: 'tests/e2e', testMatch: '**/*.spec.ts' },
  ],
});
