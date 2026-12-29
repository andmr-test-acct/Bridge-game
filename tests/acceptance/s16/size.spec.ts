// AC-S16-05: growth over the merge base is measured by compare-size.sh.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S16-05: the single file stays within the overall limit', () => {
  expectWithinSizeLimit();
});
