// M17a acceptance: the single file stays small (AC-M17-39). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is at most 3,500 bytes larger
// than `main` before this slice, and within AC-M14-27's overall limit. Once the slice has merged, only the overall limit is kept
// (docs/TESTING.md §6, "Size limits").
//
// FOR THE BUILD: measure `main` again before you start. 418,639 is main at 263f280 (2026-12-24).
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const MAIN_BEFORE_M17A = 418_639;
const GROWTH = 3_500;

test('AC-M17-39: bridge-game.html, with the badge in it, is at most 3,500 bytes larger, and within the overall limit', () => {
  expectWithinSizeLimit(['result-engineer', 'level-badge', 'engineerCost']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - MAIN_BEFORE_M17A, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
