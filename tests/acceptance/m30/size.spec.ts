// M30: the single file's size (AC-M30-09). No page is opened.
// Revised 2026-12-30 (S19's build): M30 has merged, so its own growth limit went and only the overall limit stays (docs/TESTING.md §6,
// agreed 2026-12-24).
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M30-09: bridge-game.html, with the new Help, stays within the overall limit', () => {
  expectWithinSizeLimit(['help-play-', 'Reading the forces']);
});
