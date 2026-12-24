// M23 slice 1: the single file stays small (AC-M23-10). No page is opened.
//
// Revised 2026-12-24 (the coordinator approved it for the user): was at most 9,500 bytes over 422,671, `main` at 68d2c25. On its own, slice 1
// met it with 7,524 (430,195, at 603f145). Slice 2 is in the file now, and size-slice2.spec.ts holds its growth, so this checks only the
// overall limit.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M23-10: bridge-game.html, with the cards in it, stays within the overall limit', () => {
  expectWithinSizeLimit(['intro-card', 'unlock-card', 'support-card', 'discovery']);
});
