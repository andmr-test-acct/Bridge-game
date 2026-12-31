// M34 size (AC-M34-08). Like every slice's size test it needs the built single file, so it's a Playwright file.
// Contract: the growth limit is for this slice only; once M34 has merged, only the overall limit is checked (docs/TESTING.md).
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

/** main's single file before M34, plus 200. */
const LIMIT = 648_107 + 200;

test('AC-M34-08: the single file grows by 200 bytes at most, within the overall limit', () => {
  expectWithinSizeLimit(['Save a copy to Create', 'Try in Survive']);
  expect(fs.statSync(requireBuild('single')).size).toBeLessThanOrEqual(LIMIT);
});
