// AC-S14-08. Growth (at most 2,600 bytes over the merge base) is measured by compare-size.sh, on the build and its merge base.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S14-08: the single file holds the site chooser and stays within the overall limit', () => {
  expectWithinSizeLimit(['Where do you want to build?', 'Wide river']);
});
