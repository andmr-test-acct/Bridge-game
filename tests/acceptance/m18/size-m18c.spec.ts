// Revised 2026-12-27 (M18c includes stamps and earned pictures). Measure the same single-file build as AC-M14-27.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';
import { NEW_IDS } from './support/m18c';

const MAIN_BEFORE_M18C = 542_251; // remeasured 2026-12-28 on origin/main 244a6a3 with npm run build:single
const GROWTH_M18C = 17_000; // Revised 2026-12-28 (approved allowance including the selector and stamp)

test('AC-M18-63: all three new levels fit the overall limit and add at most 17,000 bytes', () => {
  expectWithinSizeLimit(NEW_IDS);
  expect(fs.statSync(requireBuild('single')).size - MAIN_BEFORE_M18C).toBeLessThanOrEqual(GROWTH_M18C);
});
