// Vitest config used by tools/run-acceptance.ts to run one milestone's folder
// (passed with --dir). Mirrors the "acceptance" project in vitest.config.ts.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['**/*.test.ts'],
    exclude: ['**/node_modules/**', '**/.test-cache/**'], // a copy of main's tests may be unpacked in the cache
    environment: 'node',
    // A turn of the event loop after each test, so that a long file isn't aborted by vitest's 60 s worker call limit.
    setupFiles: [fileURLToPath(new URL('../tests/support/yield-between-tests.ts', import.meta.url))],
    testTimeout: 300_000,
    hookTimeout: 300_000,
    pool: 'forks',
    poolOptions: { forks: { singleFork: true } },
  },
});
