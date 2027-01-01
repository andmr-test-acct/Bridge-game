// M35 size (AC-M35-07). Revised 2027-01-01 (M35 has merged; docs/TESTING.md §6).
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M35-07: the single file is within the overall limit', () => {
  expectWithinSizeLimit(['Basics mastered!']);
});
