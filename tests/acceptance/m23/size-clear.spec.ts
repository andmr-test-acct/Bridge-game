// "Clear and honest": it's in the single file, which stays within the overall limit (AC-M23-60). No page is opened.
// Revised 2026-12-25 (M23, Force Analysis): it has merged (#131), so its own growth limit (4,500 bytes) goes (docs/TESTING.md §6, "Size limits").
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';
import { CLEAR } from './support/clear';

test('AC-M23-60: bridge-game.html, with Clear and honest in it, is within the overall limit', () => {
  expectWithinSizeLimit([CLEAR.bar.dear, 'Put a joint inside the circle first', CLEAR.badge.unlock, CLEAR.level3Hint2]);
});
