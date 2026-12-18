// NEW for M18a2 (AC-M18-10, "its fingerprint is in hashes-world.json and matches in Node, Chromium and WebKit"): the browser half
// for the second pack, as tests/determinism/determinism.spec.ts is for the main ten. It lives here, not in tests/determinism/,
// because it needs src/levels/packs.ts and the Stone arch (the determinism job runs every spec in that folder); the M18a2 build
// moves it to tests/determinism/determinism-world.spec.ts (no edit needed: SUPPORT finds tests/support from either place).
// The Node half is in tests/acceptance/m18/stone-physics.test.ts. Run it with npm run test:determinism (add --project webkit).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildSync } from 'esbuild';
import { expect, test } from '@playwright/test';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SUPPORT = fs.existsSync(path.resolve(HERE, '../support')) ? path.resolve(HERE, '../support') : path.resolve(HERE, '../../support');
const META_URL = JSON.stringify(pathToFileURL(path.join(SUPPORT, 'repo.ts')).href);
const M18_SUPPORT = path.join(SUPPORT, '../acceptance/m18/support');
const buildAt = (dir: string, entry: string, platform: 'node' | 'browser') =>
  buildSync({ entryPoints: [path.join(dir, entry)], bundle: true, platform, format: platform === 'node' ? 'cjs' : 'iife', globalName: 'DeterminismWorld', target: 'es2020', define: platform === 'node' ? { 'import.meta.url': META_URL } : {}, write: false, logLevel: 'error' })
    .outputFiles![0].text;

/** The world cases, built in Node. */
function cases(): { name: string }[] {
  const mod = { exports: {} as { worldCaseJson: () => { name: string }[] } };
  new Function('module', 'exports', 'require', buildAt(M18_SUPPORT, 'm18-determinism-cases.ts', 'node'))(mod, mod.exports, createRequire(import.meta.url));
  return mod.exports.worldCaseJson();
}

test('the world fingerprints (Stone arch reference and wrong attempt) match tests/fixtures/determinism/hashes-world.json in this browser', async ({ page }) => {
  const stored = JSON.parse(fs.readFileSync(path.join(SUPPORT, '../fixtures/determinism/hashes-world.json'), 'utf8')) as { runs: unknown };
  const list = cases();
  expect(list.map((c) => c.name).sort(), 'fixture check: the cases are the stored ones').toEqual(Object.keys(stored.runs as object).sort());
  await page.setContent('<!doctype html><title>determinism</title>');
  await page.addScriptTag({ content: buildAt(M18_SUPPORT, 'm18-determinism-browser.ts', 'browser') });
  const runs = await page.evaluate((c) => (window as unknown as { DeterminismWorld: { hashAll: (x: unknown) => unknown } }).DeterminismWorld.hashAll(c), list);
  expect(runs).toEqual(stored.runs);
});
