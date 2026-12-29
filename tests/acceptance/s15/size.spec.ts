// Growth is measured separately by compare-size.sh against the merge base.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S15-08: the single file stays within the overall limit', () => {
  expectWithinSizeLimit();
});
