import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

// Growth (at most 3,000 bytes over the merge base) is measured separately with compare-size.sh on the proposed build.
test('AC-S6-07: the single file includes the landing and stays within the overall limit', () => {
  expectWithinSizeLimit(['My bridges', 'Try in Survive']); // M34 revision
});
