// The new toolbar (H+ Light): the single file stays small (AC-M23-91). No page is opened.
//
// Revised 2026-12-26 (AC-M23-91): the toolbar has merged, so only the overall limit is kept (docs/TESTING.md §6, "Size limits").
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';
import { T } from './support/toolbar-words';

test('AC-M23-91: bridge-game.html, with the new toolbar in it, is within the overall limit', () => {
  expectWithinSizeLimit(['mirror-tip', T.mirror.text, T.card.select]);
});
