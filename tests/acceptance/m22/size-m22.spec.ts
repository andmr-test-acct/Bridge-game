// M22 acceptance: the single file stays small (AC-M22-08). No page is opened. The overall limit of 430,000 bytes stays
// AC-M14-27's.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is at most
// 414,000 bytes, and at most 13,500 bytes more than `main` before this slice. Both pass before M22 is built.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const TARGET_M22 = 414_000;
// FOR THE BUILD: M20b and M21 are built first, so measure `main` again before starting (npm run build:single) and put
// its size and commit here. 395,071 on 2026-12-23, on main bfda460.
const MAIN_BEFORE_M22 = 395_071;
const MOST_ADDED = 13_500;

const bytes = () => fs.statSync(requireBuild('single')).size;

test('AC-M22-08: bridge-game.html is at most 414,000 bytes', () => {
  const size = bytes();
  expect(size, 'fixture check: not empty').toBeGreaterThan(0);
  expect(size).toBeLessThanOrEqual(TARGET_M22);
});

test('AC-M22-08: bridge-game.html is at most 13,500 bytes larger than main before this slice', () => {
  expect(bytes(), `main bfda460 was ${MAIN_BEFORE_M22}`).toBeLessThanOrEqual(MAIN_BEFORE_M22 + MOST_ADDED);
});
