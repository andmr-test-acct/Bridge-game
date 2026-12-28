// "Help me fix it": it's in the single file, which stays within the overall limit (AC-M23-51). No page is opened.
// Revised 2026-12-25 (M23, Clear and honest): it has merged, so its own growth limit (4,500 bytes) goes (docs/TESTING.md §6, "Size limits").
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M23-51: bridge-game.html, with Help me fix it in it, is within the overall limit', () => {
  expectWithinSizeLimit(['fix-panel', 'fix-note', 'Help me fix it']);
});
