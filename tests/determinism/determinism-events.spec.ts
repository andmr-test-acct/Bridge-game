// AC-S3-03, WebKit as well as Chromium: the runs with an earthquake give the stored fingerprints
// (tests/fixtures/determinism/hashes-events.json) in each browser, as they do in Node (tests/acceptance/s03/same-shake.test.ts).
// The acceptance job has Chromium only, so this is where Safari's engine is checked. Run it with npm run test:determinism.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';
import { expect, test } from '@playwright/test';

const TESTS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const S3 = path.join(TESTS, 'acceptance/s03');
// In the Node bundle every module's import.meta.url is a file in tests/support, which is what repo.ts expects.
const META_URL = JSON.stringify(pathToFileURL(path.join(TESTS, 'support/repo.ts')).href);
const build = (entry: string, platform: 'node' | 'browser') =>
  buildSync({ entryPoints: [path.join(S3, entry)], bundle: true, platform, format: platform === 'node' ? 'cjs' : 'iife', globalName: 'EventRuns', target: 'es2020', define: platform === 'node' ? { 'import.meta.url': META_URL } : {}, write: false, logLevel: 'error' })
    .outputFiles![0].text;

/** The runs, built in Node: the starter and First crossing at each strength. */
function cases(): { name: string }[] {
  const mod = { exports: {} as { eventCases: () => { name: string }[] } };
  new Function('module', 'exports', 'require', build('event-cases.ts', 'node'))(mod, mod.exports, createRequire(import.meta.url));
  return mod.exports.eventCases();
}

test('the runs with an earthquake match tests/fixtures/determinism/hashes-events.json in this browser', async ({ page }) => {
  const stored = JSON.parse(fs.readFileSync(path.join(TESTS, 'fixtures/determinism/hashes-events.json'), 'utf8')) as { runs: object };
  const list = cases();
  expect(list.map((c) => c.name).sort(), 'fixture check: the cases are the stored ones').toEqual(Object.keys(stored.runs).sort());
  await page.setContent('<!doctype html><title>determinism</title>');
  await page.addScriptTag({ content: build('fingerprint.ts', 'browser') });
  const runs = await page.evaluate((c) => (window as unknown as { EventRuns: { fingerprintAll: (x: unknown) => unknown } }).EventRuns.fingerprintAll(c), list);
  expect(runs).toEqual(stored.runs);
});
