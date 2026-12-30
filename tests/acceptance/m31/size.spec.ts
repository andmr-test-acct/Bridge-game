// M31: the single file's size (AC-M31-04). No page is opened.
// Revised 2026-12-30 (S19's build): M31 has merged, so its own growth limit went and only the overall limit stays (docs/TESTING.md §6,
// agreed 2026-12-24).
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M31-04: bridge-game.html, with the support record, stays within the overall limit', () => {
  expectWithinSizeLimit(['supportPeaks']);
});
