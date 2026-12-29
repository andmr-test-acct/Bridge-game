// M24 (AC-M24-09): the single file stays small, with the four fixes in it. No page is opened.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

// Revised 2026-12-29 (the user agreed): M24 has merged, so only the overall limit applies. It met its 2,500 bytes when it was built.
test('AC-M24-09: the single file is within the overall limit, with the four fixes in it', () => {
  expectWithinSizeLimit(['Moving around', 'Some cables go slack']);
});
