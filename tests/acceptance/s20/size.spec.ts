// AC-S20-12: growth over `main` when the build starts (at most 3,000 bytes, or 3,200 if needed) is measured by compare-size.sh.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-S20-12: the single file holds the new Help and stays within the overall limit', () => {
  expectWithinSizeLimit(['Aim picks the spot for the monster', 'Keeps this bridge under a name of its own']);
});
