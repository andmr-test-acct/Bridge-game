// PR A + PR B. Growth over each merge base is checked by compare-size.sh.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';
test('AC-S9-13: single file includes rock fall and stays within the overall limit', () => {
  expectWithinSizeLimit(['Drop the rocks!', 'Where the rocks fall']);
});
