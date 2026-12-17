// Build task 2026-12-17: the production site and the single file don't carry each level's `calibration` block (the optimiser's
// stored result, about 49 KB once minified), which the game never reads. They still carry `reference` (the solution, hint 4).
// A Playwright spec (it opens no page), like single-size.spec.ts, so that it runs after global setup has built both outputs.
// The key names alone also appear in the schema's messages, so the check looks for a key followed by a stored number
// (`bestCost:6809`, `optimiser:1`), which only a calibration block holds. The source files must still hold them (the pattern's own check).
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { OUTPUTS, REPO_ROOT } from '../../support/repo';

const STORED = /\b(bestCost|optimiser)"?:\s*\d/;
const REFERENCE = /\breference"?:\s*[\w$]+/g;

const levelsDir = path.join(REPO_ROOT, 'src/levels');
const sources = fs.readdirSync(levelsDir).filter((f) => f.endsWith('.json')).map((f) => fs.readFileSync(path.join(levelsDir, f), 'utf8'));
const withReference = sources.filter((s) => 'reference' in (JSON.parse(s) as object)).length;

function bundleText(dir: string): string {
  const assets = path.join(dir, 'assets');
  return fs.readdirSync(assets).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(assets, f), 'utf8')).join('\n');
}

test('fixture check: every source level holds calibration and a reference, and the pattern finds the calibration', () => {
  expect(sources.length).toBeGreaterThanOrEqual(10);
  for (const s of sources) expect(STORED.test(s), 'a source level has no calibration').toBe(true);
  expect(withReference).toBeGreaterThanOrEqual(10);
});

test('the single file carries no calibration block, and every level keeps its reference', () => {
  const text = fs.readFileSync(requireBuild('single'), 'utf8');
  expect(STORED.test(text), 'the single file still holds a calibration block').toBe(false);
  expect((text.match(REFERENCE) ?? []).length).toBeGreaterThanOrEqual(withReference);
});

test('the production site carries no calibration block, and every level keeps its reference', () => {
  requireBuild('prod');
  const text = bundleText(OUTPUTS.prod);
  expect(STORED.test(text), 'the production bundle still holds a calibration block').toBe(false);
  expect((text.match(REFERENCE) ?? []).length).toBeGreaterThanOrEqual(withReference);
});
