// PR A + PR B. Growth over each merge base is checked by compare-size.sh.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';
test('AC-S5-13: single file includes the monster and chooser within the overall cap', () => {
  expectWithinSizeLimit(['The monster thumped the road', 'Choose a disaster']);
});
