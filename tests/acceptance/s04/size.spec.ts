import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

// Growth is measured separately with compare-size.sh on the proposed build.
test('AC-S4-10: the single file includes Destroy it within the overall limit', () => {
  expectWithinSizeLimit(['A quake does much less to an empty road.']);
});
