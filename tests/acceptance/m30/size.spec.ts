// M30: the single file's size (AC-M30-09). No page is opened.
// M32 revision: it has merged, so its own growth limit has gone and only the overall limit stays (docs/TESTING.md §6).
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M30-09: bridge-game.html, with this slice in it, is within the overall limit', () => {
  expectWithinSizeLimit(['help-play-', 'Reading the forces']);
});
