// M17a acceptance: the single file stays small (AC-M17-39). No page is opened.
//
// Revised 2026-12-24 (the user agreed that a merged slice's size test checks only the overall limit; M17a merged in PR #126): was at
// most 3,500 bytes over 420,087, `main` at 77e7819, which it met with 2,584.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M17-39: bridge-game.html, with the badge in it, stays within the overall limit', () => {
  expectWithinSizeLimit(['result-engineer', 'level-badge', 'engineerCost']);
});
