import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

// No share is set for S11: only the overall limit (AC-M14-27). The build reports the bytes added.
test('AC-S11-06: the single file includes the new row and stays within the overall limit', () => {
  expectWithinSizeLimit(['Random spot']);
});
