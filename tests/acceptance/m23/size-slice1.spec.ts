// M23 slice 1: the single file stays small (AC-M23-10). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is at most 9,500 bytes larger
// than `main` before this slice, and within AC-M14-27's overall limit. Once the slice has merged, only the overall limit is kept
// (docs/TESTING.md §6, "Size limits").
//
// Revised 2026-12-24 (the user agreed; was 8,000: a trial with everything in it added 8,902).
// 422,671 is main at 68d2c25 (2026-12-24). Measure again when the build starts.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BEFORE_SLICE_1 = 422_671;
const GROWTH = 9_500;

test('AC-M23-10: bridge-game.html, with the cards in it, is at most 9,500 bytes larger, and within the overall limit', () => {
  expectWithinSizeLimit(['intro-card', 'unlock-card', 'support-card', 'discovery']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BEFORE_SLICE_1, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
