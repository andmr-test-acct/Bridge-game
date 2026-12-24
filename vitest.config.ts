import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// A turn of the event loop after each test, so that a long file isn't aborted by vitest's 60 s worker call limit.
const YIELD = fileURLToPath(new URL('./tests/support/yield-between-tests.ts', import.meta.url));

// Test layers (see docs/TESTING.md):
//   unit, integration  -> `npm test`
//   acceptance (logic) -> run per milestone status by the acceptance runner
// Browser-level acceptance and E2E tests run under Playwright (playwright.config.ts).
export default defineConfig({
  test: {
    passWithNoTests: true,
    // Coverage targets from docs/TESTING.md §6, measured by unit + integration tests.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts', 'tools/lib/**/*.ts'],
      // main.ts is a two-line browser bootstrap, covered by browser acceptance tests (AC-M2-01/04/05).
      exclude: ['src/main.ts', 'src/env.d.ts'],
      reporter: ['text', 'html'],
      thresholds: {
        lines: 80,
        'src/core/**': { lines: 90 },
        'src/physics/**': { lines: 90 },
        'src/scoring/**': { lines: 90 },
        'src/learning/diagnosis/**': { lines: 90 },
        'src/validation/**': { lines: 90 },
        'src/sandbox/**': { lines: 90 },
      },
    },
    projects: [
      {
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.test.ts'],
          environment: 'node',
          setupFiles: [YIELD],
        },
      },
      {
        test: {
          name: 'integration',
          include: ['tests/integration/**/*.test.ts'],
          environment: 'node',
          setupFiles: [YIELD],
        },
      },
      {
        test: {
          name: 'acceptance',
          include: ['tests/acceptance/**/*.test.ts'],
          environment: 'node',
          setupFiles: [YIELD],
          // Acceptance tests run builds and CLIs, so they are slow and must not
          // run in parallel with each other (they share dist/ folders).
          testTimeout: 300_000,
          hookTimeout: 300_000,
          pool: 'forks',
          poolOptions: { forks: { singleFork: true } },
        },
      },
    ],
  },
});
