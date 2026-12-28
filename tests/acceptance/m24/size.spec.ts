// M24 (AC-M24-09): the single file stays small, with the four fixes in it. No page is opened.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

/** `main` without M24. Revised 2026-12-28 (S13 merged into main, cdf1edd; the user agreed): was 559_208, at e1a9654. */
const BEFORE = 560_105;

test('AC-M24-09: at most 2,500 bytes more than main, and within the overall limit', () => {
  expectWithinSizeLimit(['Moving around', 'Some cables go slack']);
  expect(fs.statSync(requireBuild('single')).size).toBeLessThanOrEqual(BEFORE + 2_500);
});
