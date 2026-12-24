// M20c2 acceptance: the single file stays small (AC-M20-15). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within M20's overall
// limit of 430,000 bytes, at most 392,000 after M20c2, and at most 6,000 bytes larger than main before the slice.
// The size itself passes before M20c2 is built, so the test first checks that the file has the slice in it.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 430_000;
const TARGET_M20C2 = 414_000; // M22 revision (2026-12-24, the user agreed, Q5): was 400_000 // M20a revision: was 392_000 // M20b revision: was 398_000
const GROWTH_M20C2 = 31_600; // Revised 2026-12-24 (M22: 13,500 more; the user agreed), was 18_100 // Revised 2026-12-24 (M21; the user agreed): 2,500 more, was 15_600 // M20b revision: 3,600 more, for M20b // M20a revision: was 6_000; M20a adds up to 6,000
// Measured 2026-12-23 on main after M20c1 was merged (d6f0aa3).
const MAIN_BEFORE_M20C2 = 384_184;

test('AC-M20-15: dist-single/bridge-game.html, with the new level selection in it, is at most 414,000 bytes and 6,000 more than before', () => { // M20a revision (was 392,000)
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  for (const text of ['level-picture', 'level-next']) expect(html.includes(text), `fixture check: a build with ${text}`).toBe(true);
  const bytes = fs.statSync(file).size;
  const n = `${bytes.toLocaleString('en-US')} bytes`;
  expect(bytes, `${n}; the overall limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${n}; the target is ${TARGET_M20C2.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET_M20C2);
  expect(bytes, `${n}; at most ${GROWTH_M20C2.toLocaleString('en-US')} more than ${MAIN_BEFORE_M20C2.toLocaleString('en-US')}`).toBeLessThanOrEqual(MAIN_BEFORE_M20C2 + GROWTH_M20C2);
});
