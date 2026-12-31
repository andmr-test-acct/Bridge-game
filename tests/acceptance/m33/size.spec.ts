// M33: the single file's size (AC-M33-08). No page is opened.
// Revised 2026-12-31: M33 has merged, so its growth limit over `main` is gone and only the overall limit stays (docs/TESTING.md §6).
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M33-08: bridge-game.html, with the new words, is within the overall limit', () => {
  expectWithinSizeLimit(['Just its own weight', 'These forces cancel out']);
});
