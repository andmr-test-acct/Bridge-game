import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';
// Growth is measured separately with compare-size.sh, on the build and merge base.
test('AC-S12-08: single file includes free-build copying and stays within the overall limit', () => {
  expectWithinSizeLimit(['Copy saved. You can now test it in Survive.']); // M34 revision
});
