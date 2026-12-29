import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

// Revised 2026-12-25 (S2 has merged, #129): only the overall limit is kept (docs/TESTING.md §6, "Size limits"). The growth check, at most 3,000
// bytes over the merge base, is gone.

test('AC-S2-08: the single file includes S2 and stays within the overall limit', () => {
  // Revised 2026-12-29 (M27 slice B): the Build it door is gone.
  expectWithinSizeLimit(['sandbox-starter', 'Remix a level']);
});
