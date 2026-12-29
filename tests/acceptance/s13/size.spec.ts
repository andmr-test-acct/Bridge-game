// AC-S13-07. Growth (at most 900 bytes over the merge base) is measured by compare-size.sh, on the build and its merge base.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S13-07: the single file holds the new words and stays within the overall limit', () => {
  // Revised 2026-12-29 (M27 slice B): the door's line is gone.
  expectWithinSizeLimit(['It broke before the meteor landed.']);
});
