// Guard (b), browser half (docs/ideas/same-physics-spec.md): each browser engine gives the stored fingerprint for
// every run, bit for bit, as Node does (tests/unit/physics/determinism.test.ts).
// The level data is JSON that Playwright's loader can't import, so esbuild bundles both halves: the case list for
// Node (here) and the simulation for the page.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';
import { expect, test } from '@playwright/test';

const SUPPORT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../support');
// In the Node bundle every module's import.meta.url is a file in tests/support, which is what repo.ts expects.
const META_URL = JSON.stringify(pathToFileURL(path.join(SUPPORT, 'repo.ts')).href);
const build = (entry: string, platform: 'node' | 'browser') =>
  buildSync({ entryPoints: [path.join(SUPPORT, entry)], bundle: true, platform, format: platform === 'node' ? 'cjs' : 'iife', globalName: 'Determinism', target: 'es2020', define: platform === 'node' ? { 'import.meta.url': META_URL } : {}, write: false, logLevel: 'error' })
    .outputFiles![0].text;

/** The case list, built in Node as the unit test builds it. */
function cases(): unknown[] {
  const mod = { exports: {} as { determinismCases: () => unknown[] } };
  new Function('module', 'exports', 'require', build('determinism-cases.ts', 'node'))(mod, mod.exports, createRequire(import.meta.url));
  return mod.exports.determinismCases();
}

test('the simulation gives the stored fingerprints in this browser', async ({ page }) => {
  const stored = JSON.parse(fs.readFileSync(path.join(SUPPORT, '../fixtures/determinism/hashes.json'), 'utf8')) as { runs: unknown };
  await page.setContent('<!doctype html><title>determinism</title>');
  await page.addScriptTag({ content: build('determinism.ts', 'browser') });
  const runs = await page.evaluate((c) => (window as unknown as { Determinism: { hashAll: (x: unknown) => unknown } }).Determinism.hashAll(c), cases());
  expect(runs).toEqual(stored.runs);
});
