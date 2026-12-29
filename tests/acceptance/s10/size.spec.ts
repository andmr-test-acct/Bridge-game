// AC-S10-13: growth over the merge base is measured by compare-size.sh.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S10-13: the single file holds the snowstorm and stays within the overall limit', () => {
  expectWithinSizeLimit(['It broke before much snow had landed.']);
});
