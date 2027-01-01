// M35 size (AC-M35-07). Once M35 has merged, only the overall limit applies (tests/support/size.ts), as for earlier slices.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit, SIZE_LIMIT } from '../../support/size';

test('AC-M35-07: the single file has the card, grows at most 3,000 bytes over 648,099, and the overall limit is 700,000', () => {
  expect(SIZE_LIMIT).toBe(700_000);
  expectWithinSizeLimit(['Basics mastered!']);
  expect(fs.statSync(requireBuild('single')).size).toBeLessThanOrEqual(648_099 + 3_000);
});
