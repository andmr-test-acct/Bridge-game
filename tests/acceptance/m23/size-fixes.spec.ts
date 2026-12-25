// M23's play-test fixes: the single file stays small (AC-M23-31). No page is opened.
// Revised 2026-12-25 (the fixes merged in #127; keep the overall limit under docs/TESTING.md §6).
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M23-31: bridge-game.html, with the badge’s card and the demo’s Back in it, stays within the overall limit', () => {
  expectWithinSizeLimit(['badge-ok', 'demo-back']);
});
