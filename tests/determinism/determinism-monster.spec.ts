// AC-S5-02, WebKit as well as Chromium: the monster's four runs give the stored fingerprints
// (tests/fixtures/determinism/hashes-monster.json) in each browser, as they do in Node (tests/acceptance/s05/engine.test.ts).
// The acceptance job has Chromium only, so this is where Safari's engine is checked. Run it with npm run test:determinism.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';
import { expect, test } from '@playwright/test';

const TESTS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// In the Node bundle every module's import.meta.url is a file in tests/support, which is what repo.ts expects.
const META_URL = JSON.stringify(pathToFileURL(path.join(TESTS, 'support/repo.ts')).href);
const build = (entry: string, platform: 'node' | 'browser') =>
  buildSync({ entryPoints: [path.join(TESTS, 'acceptance', entry)], bundle: true, platform, format: platform === 'node' ? 'cjs' : 'iife', globalName: 'MonsterRuns', target: 'es2020', define: platform === 'node' ? { 'import.meta.url': META_URL } : {}, write: false, logLevel: 'error' })
    .outputFiles![0].text;

/** The runs, built in Node: the starter at each strength, and Heavy river's reference at Extreme. */
function monsterCases(): { name: string }[] {
  const mod = { exports: {} as { cases: () => { name: string }[] } };
  new Function('module', 'exports', 'require', build('s05/fixtures.ts', 'node'))(mod, mod.exports, createRequire(import.meta.url));
  return mod.exports.cases();
}

test('the runs with the monster match tests/fixtures/determinism/hashes-monster.json in this browser', async ({ page }) => {
  const stored = JSON.parse(fs.readFileSync(path.join(TESTS, 'fixtures/determinism/hashes-monster.json'), 'utf8')) as { runs: object };
  const list = monsterCases();
  expect(list.map((c) => c.name).sort(), 'fixture check: the cases are the stored ones').toEqual(Object.keys(stored.runs).sort());
  await page.setContent('<!doctype html><title>determinism</title>');
  await page.addScriptTag({ content: build('s03/fingerprint.ts', 'browser') });
  const runs = await page.evaluate((c) => (window as unknown as { MonsterRuns: { fingerprintAll: (x: unknown) => unknown } }).MonsterRuns.fingerprintAll(c), list);
  expect(runs).toEqual(stored.runs);
});
