import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

// Revised 2026-12-24 (the user agreed that a merged slice's size test checks only the overall limit; these fixes merged in PRs #124
// and #125): was at most 2,000 bytes over 418,182, `main` at ce5186c, which they met.
test('AC-S1-29: the build including the reordered list stays within the overall limit', () => {
  expectWithinSizeLimit(['Most recently changed first']);
});
