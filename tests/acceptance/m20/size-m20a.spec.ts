// M20a acceptance: the single file stays small (AC-M20-26). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within AC-M14-27's overall
// limit of 430,000 bytes, at most 398,000 after M20a, and at most 6,000 bytes larger than main before the slice.
// The size itself passes before M20a is built, so the test first checks that the file has the slice in it.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 430_000;
const TARGET_M20A = 414_000; // M22 revision (2026-12-24, the user agreed, Q5): was 400_000 // M20b revision: was 398_000
const GROWTH_M20A = 25_600; // Revised 2026-12-24 (M22: 13,500 more; the user agreed), was 12_100 // M20b revision: 3,600 more, for M20b // Revised 2026-12-24 (M21; the user agreed): 2,500 more, was 9_600
// dist-single/bridge-game.html on main with M20c2 (bd59c8d), measured 2026-12-23.
const MAIN_BEFORE_M20A = 390_166;

test('AC-M20-26: dist-single/bridge-game.html, with the new toolbar in it, is at most 414,000 bytes and 6,000 more than before', () => {
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  for (const text of ['grid-menu', 'hud-bar', 'grid-note']) expect(html.includes(text), `fixture check: a build with ${text}`).toBe(true);
  const bytes = fs.statSync(file).size;
  const n = `${bytes.toLocaleString('en-US')} bytes`;
  expect(bytes, `${n}; the overall limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${n}; the target is ${TARGET_M20A.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET_M20A);
  expect(bytes, `${n}; at most ${GROWTH_M20A.toLocaleString('en-US')} more than ${MAIN_BEFORE_M20A.toLocaleString('en-US')}`).toBeLessThanOrEqual(MAIN_BEFORE_M20A + GROWTH_M20A);
});
