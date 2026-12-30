// AC-S18-05: growth over the merge base (at most 800 bytes) is measured by compare-size.sh.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S18-05: the single file holds the new label and stays within the overall limit', () => {
  expectWithinSizeLimit(['Without the disaster']);
});
