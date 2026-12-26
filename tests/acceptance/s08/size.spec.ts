import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S8-06: the single file includes the monster truck and stays within the overall limit', () => {
  expectWithinSizeLimit(['monster-truck']);
});
