// AC-S10-02, Chromium and WebKit: the snow runs give the stored fingerprints (tests/fixtures/determinism/hashes-snow.json) in each
// browser, as they do in Node (tests/acceptance/s10/determinism.test.ts). The build records the file once.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';
import { expect, test } from '@playwright/test';

const TESTS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const META_URL = JSON.stringify(pathToFileURL(path.join(TESTS, 'support/repo.ts')).href);
const build = (platform: 'node' | 'browser') =>
  buildSync({ entryPoints: [path.join(TESTS, 'acceptance/s10/determinism-cases.ts')], bundle: true, platform, format: platform === 'node' ? 'cjs' : 'iife', globalName: 'SnowRuns', target: 'es2020', define: platform === 'node' ? { 'import.meta.url': META_URL } : {}, write: false, logLevel: 'error' })
    .outputFiles![0].text;

test('AC-S10-02: the snow runs match tests/fixtures/determinism/hashes-snow.json in this browser', async ({ page }) => {
  const stored = JSON.parse(fs.readFileSync(path.join(TESTS, 'fixtures/determinism/hashes-snow.json'), 'utf8')) as { runs: object };
  const mod = { exports: {} as { snowCases: () => { name: string }[] } };
  new Function('module', 'exports', 'require', build('node'))(mod, mod.exports, createRequire(import.meta.url));
  const list = mod.exports.snowCases();
  expect(list.map((c) => c.name).sort(), 'fixture check: the cases are the stored ones').toEqual(Object.keys(stored.runs).sort());
  await page.setContent('<!doctype html><title>determinism</title>');
  await page.addScriptTag({ content: build('browser') });
  const runs = await page.evaluate((c) => (window as unknown as { SnowRuns: { fingerprintAll: (x: unknown) => unknown } }).SnowRuns.fingerprintAll(c), list);
  expect(runs).toEqual(stored.runs);
});
