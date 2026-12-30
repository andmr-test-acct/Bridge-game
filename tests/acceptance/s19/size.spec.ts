// AC-S19-05: growth over the merge base (at most 2,200 bytes) is measured by compare-size.sh.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S19-05: the single file holds the new lines and stays within the overall limit', () => {
  expectWithinSizeLimit(['That was in ', ' in a row']);
});
