// M27 slice B's size. Revised 2026-12-29 (M27 has merged, so only the overall limit applies, docs/TESTING.md; the user agreed): the
// 3,000-byte growth limit is gone.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M27-12: the single file holds the four signs and stays within the overall limit', () => {
  expectWithinSizeLimit(['menu-survive', 'Unlocked after Level 2']);
});
