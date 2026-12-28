// AC-S3-10: the single file holds S3 and stays within the overall limit. The 6,500-byte growth over the merge base is
// measured by compare-size.sh, as AC-S2-08 was (record both SHAs); PR A and PR B together.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S3-10: the single file includes the disaster engine and stays within the overall limit', () => {
  expectWithinSizeLimit(['The earthquake shook the ground under the supports']);
});
