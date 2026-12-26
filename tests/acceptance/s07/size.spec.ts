import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

// Growth (at most 2,500 bytes over the merge base) is measured separately with compare-size.sh on the proposed build.
test('AC-S7-07: the single file includes Save a copy and the leave question and stays within the overall limit', () => {
  expectWithinSizeLimit(['Leave your changes?', 'Save a copy']);
});
