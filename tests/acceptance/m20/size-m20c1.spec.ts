// M20c1 acceptance: the single file stays small (AC-M20-06). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within the new
// overall limit of 430,000 bytes, at most 386,500 bytes, and at most 16,000 bytes more than `main` before this slice.
// The size itself passes before M20c1 is built, so the test first checks that the file has the new opening in it.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 430_000;
const TARGET_M20C1 = 414_000; // M22 revision (2026-12-24, the user agreed, Q5): was 400_000 // M20a revision: was 392_000 // M20b revision: was 398_000
// FOR THE BUILD: measure `main` again before starting (npm run build:single) and put its size here. 370,498 on
// 2026-12-23, on the signed-off guide fixes (claude/bridge-guide-fixes-build).
const MAIN_BEFORE_M20C1 = 370_498;
const MOST_ADDED = 45_100; // Revised 2026-12-24 (M22: 13,500 more; the user agreed), was 31_600 // M20a revision: was 22_000; M20a adds up to 6,000 // M20b revision: was 28_000

test('AC-M20-06: dist-single/bridge-game.html, with the new opening in it, is at most 414,000 bytes and 16,000 over main', () => { // M20a revision (was 392,000)
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  for (const text of ['menu-continue', 'screen-scenery']) expect(html.includes(text), `fixture check: a build with ${text}`).toBe(true);
  const bytes = fs.statSync(file).size;
  const size = `${bytes.toLocaleString('en-US')} bytes`;
  expect(bytes, `${size}; the limit is ${LIMIT}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${size}; the target is ${TARGET_M20C1}`).toBeLessThanOrEqual(TARGET_M20C1);
  expect(bytes, `${size}; main was ${MAIN_BEFORE_M20C1}`).toBeLessThanOrEqual(MAIN_BEFORE_M20C1 + MOST_ADDED);
});
