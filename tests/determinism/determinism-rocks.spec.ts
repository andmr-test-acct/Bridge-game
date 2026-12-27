// AC-S9-02, WebKit as well as Chromium: the rock-fall runs give the stored fingerprints
// (tests/fixtures/determinism/hashes-rocks.json) in each browser, as they do in Node (tests/acceptance/s09/determinism.test.ts).
// Skipped while S9 is planned in tests/milestones.json: the build records the file and marks S9 in progress together.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';
import { expect, test } from '@playwright/test';

const TESTS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const META_URL = JSON.stringify(pathToFileURL(path.join(TESTS, 'support/repo.ts')).href);
const build = (platform: 'node' | 'browser') =>
  buildSync({ entryPoints: [path.join(TESTS, 'acceptance/s09/determinism-cases.ts')], bundle: true, platform, format: platform === 'node' ? 'cjs' : 'iife', globalName: 'RockRuns', target: 'es2020', define: platform === 'node' ? { 'import.meta.url': META_URL } : {}, write: false, logLevel: 'error' })
    .outputFiles![0].text;

const planned = (JSON.parse(fs.readFileSync(path.join(TESTS, 'milestones.json'), 'utf8')) as { milestones: Record<string, string> }).milestones.S9 === 'planned';

test('AC-S9-02: the rock-fall runs match tests/fixtures/determinism/hashes-rocks.json in this browser', async ({ page }) => {
  test.skip(planned, 'S9 is not built yet');
  const stored = JSON.parse(fs.readFileSync(path.join(TESTS, 'fixtures/determinism/hashes-rocks.json'), 'utf8')) as { runs: object };
  const mod = { exports: {} as { rockCases: () => { name: string }[] } };
  new Function('module', 'exports', 'require', build('node'))(mod, mod.exports, createRequire(import.meta.url));
  const list = mod.exports.rockCases();
  expect(list.map((c) => c.name).sort(), 'fixture check: the cases are the stored ones').toEqual(Object.keys(stored.runs).sort());
  await page.setContent('<!doctype html><title>determinism</title>');
  await page.addScriptTag({ content: build('browser') });
  const runs = await page.evaluate((c) => (window as unknown as { RockRuns: { fingerprintAll: (x: unknown) => unknown } }).RockRuns.fingerprintAll(c), list);
  expect(runs).toEqual(stored.runs);
});
