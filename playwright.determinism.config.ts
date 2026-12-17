import { defineConfig } from '@playwright/test';

// Guard (b), browser half (docs/ideas/same-physics-spec.md): the simulation, bundled on its own, run in each browser
// engine and compared with the stored fingerprints. No game build is needed, so there is no global setup.
// npm run test:determinism runs Chromium; add `--project webkit` (needs `npx playwright install --with-deps webkit`).
export default defineConfig({
  testDir: 'tests/determinism',
  testMatch: '**/*.spec.ts',
  outputDir: 'test-results/determinism',
  timeout: 120_000,
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { trace: 'off' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});
