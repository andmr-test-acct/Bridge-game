// M23's play-test fixes: the single file stays small (AC-M23-31). No page is opened.
//
// Revised 2026-12-25 (Help; the user agreed: AC-M23-38): only the overall limit. The fixes added at most 5,000 bytes to 440,641; Help has a
// limit of its own (size-help.spec.ts).
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M23-31: bridge-game.html, with the badge’s card and the demo’s Back in it, is within the overall limit', () => {
  expectWithinSizeLimit(['badge-ok', 'demo-back']);
});
