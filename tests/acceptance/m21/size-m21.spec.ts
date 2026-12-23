// M21 acceptance: the single file stays small (AC-M21-08). No page is opened. Both checks pass before M21 is built.
//
// Contract: dist-single/bridge-game.html (npm run build:single) is at most 2,500 bytes larger than `main` before this slice,
// and at most 398,000 bytes in all. If another slice merges first, both numbers are measured again.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

// Measured 2026-12-23 with `npm run build:single` on a clean checkout of main aaf4a61 (its src is that of 65d7e88).
const MAIN_BEFORE_M21 = 395_071;
const MOST_ADDED = 2_500;
const LIMIT = 398_000;

const bytes = () => fs.statSync(requireBuild('single')).size;

test('AC-M21-08: dist-single/bridge-game.html is at most 2,500 bytes larger than main before M21', () => {
  const size = bytes();
  expect(size, `${size.toLocaleString('en-US')} bytes; main was ${MAIN_BEFORE_M21}`).toBeLessThanOrEqual(MAIN_BEFORE_M21 + MOST_ADDED);
});

test('AC-M21-08: dist-single/bridge-game.html is at most 398,000 bytes in all', () => {
  const size = bytes();
  expect(size, `${size.toLocaleString('en-US')} bytes`).toBeLessThanOrEqual(LIMIT);
});
