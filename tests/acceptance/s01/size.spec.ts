import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { SIZE_LIMIT } from '../../support/size';

// AC-S1-08, revised 2026-12-23 (the user agreed): the zero-growth check applied to the slice (a) build, which met it
// (395,071 bytes on main c985bc5 and on the build, recorded in docs/sandbox/STATUS.md). From now on only the overall
// limit applies, so later slices can grow the file within their own size criteria.
// Revised 2026-12-25 (the user agreed): the overall limit is 531,000 bytes, was 470,000.
// Revised 2026-12-27 (the user agreed): the overall limit is 580,000 bytes, was 550,000 after 531,000.
// Revised 2026-12-29 (the limit was raised; the user agreed): the overall limit is 650,000 bytes, was 580,000.
// Revised 2026-12-31 (M35, AC-M35-07; the user agreed): the overall limit is 700,000 bytes, was 650,000.

function singleFileBytes(): number {
  return fs.statSync(requireBuild('single')).size;
}

test('AC-S1-08: bridge-game.html is non-empty', () => {
  expect(singleFileBytes()).toBeGreaterThan(0);
});

test('AC-S1-08: bridge-game.html stays within 700,000 bytes overall', () => {
  expect(singleFileBytes()).toBeLessThanOrEqual(SIZE_LIMIT);
});
