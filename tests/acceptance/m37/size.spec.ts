// M37 size (AC-M37-10). The overall 700,000 limit is tests/support/size.ts's; this is the slice's own growth limit. Once M37 has merged,
// only the overall limit applies, as for earlier slices. The other half (CI time) isn't a test.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M37-10: the single file has the new parts and grows at most 8,000 bytes over 651,565', () => {
  expectWithinSizeLimit(['Save a copy to Create', 'Nothing to import yet']);
  expect(fs.statSync(requireBuild('single')).size).toBeLessThanOrEqual(651_565 + 8_000);
});
