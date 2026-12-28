// Revised 2026-12-28 (the user agreed): M18c has merged, so only the overall limit applies. It met its own 17,000 bytes when it
// was built. Measure the same single-file build as AC-M14-27.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';
import { NEW_IDS } from './support/m18c';

test('AC-M18-63: the three new levels are in the single file, which is within the overall limit', () => {
  expectWithinSizeLimit(NEW_IDS);
});
