// M32: the single file's size (AC-M32-09). No page is opened.
// Revised 2026-12-30: M32 has merged, so its growth limit over `main` is gone and only the overall limit stays (docs/TESTING.md §6).
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M32-09: bridge-game.html, with the result’s lines and links, is within the overall limit', () => {
  expectWithinSizeLimit(['Hardest-working piece', 'What does this mean?']);
});
