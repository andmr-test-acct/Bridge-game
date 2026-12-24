// M21 acceptance: the single file stays small (AC-M21-08). No page is opened. Both checks pass before M21 is built.
//
// Contract: dist-single/bridge-game.html (npm run build:single) is at most 16,000 bytes larger than `main` before this slice,
// and at most 414,000 bytes in all. If another slice merges first, both numbers are measured again.
//
// Revised 2026-12-24 (M20b merged first and the size limits clashed; the user agreed): main measured again (5da7f8d, with
// M20b: 397,416, was 395,071), and the limit in all is 400,000, was 398,000.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

// Measured 2026-12-24 with `npm run build:single` on a clean checkout of main 5da7f8d.
const MAIN_BEFORE_M21 = 397_416;
const MOST_ADDED = 16_000; // Revised 2026-12-24 (M22: 13,500 more; the user agreed), was 2_500
const LIMIT = 414_000; // M22 revision (2026-12-24, the user agreed, Q5): was 400_000

const bytes = () => fs.statSync(requireBuild('single')).size;

test('AC-M21-08: dist-single/bridge-game.html is at most 16,000 bytes larger than main before M21', () => {
  const size = bytes();
  expect(size, `${size.toLocaleString('en-US')} bytes; main was ${MAIN_BEFORE_M21}`).toBeLessThanOrEqual(MAIN_BEFORE_M21 + MOST_ADDED);
});

test('AC-M21-08: dist-single/bridge-game.html is at most 414,000 bytes in all', () => {
  const size = bytes();
  expect(size, `${size.toLocaleString('en-US')} bytes`).toBeLessThanOrEqual(LIMIT);
});
