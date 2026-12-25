// M23 slice 2: the single file stays small (AC-M23-18), with the demo, Help and the offer in it. No page is opened.
// Revised 2026-12-25 (the user's play-test: AC-M23-31): only the overall limit; the fixes have a limit of their own (size-fixes.spec.ts). Slice 2 was
// 440,641 bytes, 10,446 more than slice 1 (its limit was 11,000).
// Revised 2026-12-25 (Help; the user agreed): the build it looks for has Help's sheet, whose tabs' test IDs are made from their names.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M23-18: bridge-game.html, with the demo, Help and the offer in it, is within the overall limit', () => {
  expectWithinSizeLimit(['demo-skip', 'help-close', 'hint-offer-close']);
});
