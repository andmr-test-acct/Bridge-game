// AC-S17-12: growth over the merge base is measured by compare-size.sh.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S17-12: the single file holds the tornado and stays within the overall limit', () => {
  expectWithinSizeLimit(['It broke before the tornado reached the bridge.', 'Twist it!']);
});
