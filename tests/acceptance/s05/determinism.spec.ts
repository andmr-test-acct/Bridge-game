import { test, expect } from '@playwright/test';
import { buildSync } from 'esbuild';
import { installClock } from '../../support/clock';
import { cases, original } from './browser-fixtures';
import type { fingerprintAll } from '../s03/fingerprint';
import { loadFixture } from '../../support/game';
const stored = loadFixture<{ runs: unknown }>('determinism/hashes-monster.json');
import { sequence } from './sequence';

const browserName = process.env.S5_WEBKIT === '1' ? 'webkit' : 'chromium';
test.use({ browserName, deviceScaleFactor: 1 });
const bundle = (file: string) => buildSync({
  entryPoints: ['tests/acceptance/' + file + '.ts'], bundle: true, write: false,
  format: 'iife', globalName: 'MonsterTests', platform: 'browser', target: 'es2020',
}).outputFiles[0].text;

// PR A
// Revised 2026-12-26 (S5: the user agreed). The S5 build replaces the probe values in
// hashes-monster.json once from the real implementation, with a dated note.
// Node, Chromium and WebKit all check that same fixture.
test(`AC-S5-02: ${browserName} reproduces all four stored Node checkpoint sequences`, async ({ page }) => {
  await installClock(page);
  await page.addScriptTag({ content: bundle('s03/fingerprint') });
  const values = await page.evaluate(c => (window as unknown as { MonsterTests: { fingerprintAll: typeof fingerprintAll } }).MonsterTests.fingerprintAll(c), cases());
  expect(values).toEqual(stored.runs);
});
// PR B
test(`AC-S5-05: ${browserName} and Node agree on frames and ending after identical calls`, async ({ page }) => {
  await installClock(page);
  await page.addScriptTag({ content: bundle('s05/sequence') });
  const { design } = original();
  const actual = await page.evaluate(d => (window as unknown as { MonsterTests: { sequence: typeof sequence } }).MonsterTests.sequence(d), design);
  expect(['cut', 'fell'], 'the monster cut the starter').toContain(actual?.ending);
  expect(actual).toEqual(sequence(design));
});
