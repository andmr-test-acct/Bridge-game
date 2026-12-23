import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

// AC-S1-08, revised 2026-12-23 (the user agreed): the zero-growth check applied to the slice (a) build, which met it
// (395,071 bytes on main c985bc5 and on the build, recorded in docs/sandbox/STATUS.md). From now on only the overall
// limit applies, so later slices can grow the file within their own size criteria.
const LIMIT = 430_000;

function singleFileBytes(): number {
  return fs.statSync(requireBuild('single')).size;
}

test('AC-S1-08: bridge-game.html is non-empty', () => {
  expect(singleFileBytes()).toBeGreaterThan(0);
});

test('AC-S1-08: bridge-game.html stays within 430,000 bytes overall', () => {
  expect(singleFileBytes()).toBeLessThanOrEqual(LIMIT);
});
