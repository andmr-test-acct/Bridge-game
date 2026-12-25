// AC-S3-03 (browser half): Chromium gives the stored fingerprints of tests/fixtures/determinism/hashes-events.json, as
// Node does (same-shake.test.ts). The page needs no game build: the simulation is bundled on its own.
// WebKit: run this file's bundle there too (the acceptance job installs Chromium only); see the hand-over.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';
import { expect, test } from '@playwright/test';
import { REPO_ROOT } from '../../support/repo';

const HERE = path.join(REPO_ROOT, 'tests/acceptance/s03');
const META_URL = JSON.stringify(pathToFileURL(path.join(REPO_ROOT, 'tests/support/repo.ts')).href);
const bundle = (entry: string, platform: 'node' | 'browser') =>
  buildSync({ entryPoints: [path.join(HERE, entry)], bundle: true, platform, format: platform === 'node' ? 'cjs' : 'iife', globalName: 'EventRuns', target: 'es2020', define: platform === 'node' ? { 'import.meta.url': META_URL } : {}, write: false, logLevel: 'error' })
    .outputFiles![0].text;

test('AC-S3-03: Chromium gives the stored fingerprints for the runs with events', async ({ page }) => {
  const file = path.join(REPO_ROOT, 'tests/fixtures/determinism/hashes-events.json');
  expect(fs.existsSync(file), 'tests/fixtures/determinism/hashes-events.json exists (the build records it)').toBe(true);
  const stored = JSON.parse(fs.readFileSync(file, 'utf8')) as { runs: Record<string, unknown> };
  const mod = { exports: {} as { eventCases: () => { name: string }[] } };
  new Function('module', 'exports', 'require', bundle('event-cases.ts', 'node'))(mod, mod.exports, createRequire(import.meta.url));
  const cases = mod.exports.eventCases();
  expect(cases.map((c) => c.name).sort(), 'fixture check: the cases are the stored ones').toEqual(Object.keys(stored.runs).sort());
  await page.setContent('<!doctype html><title>determinism</title>');
  await page.addScriptTag({ content: bundle('fingerprint.ts', 'browser') });
  const runs = await page.evaluate((c) => (window as unknown as { EventRuns: { fingerprintAll: (x: unknown) => unknown } }).EventRuns.fingerprintAll(c), cases);
  expect(runs).toEqual(stored.runs);
});
