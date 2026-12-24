import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

// Refresh on a new merge base. Node v24.22.3, npm ci, npm run build:single.
// origin/main ce5186c436ce2ccf87affbae7ddc6653d9d743ce
const base = 418_182;

test('AC-S1-29: the build including the reordered list grows by at most 2,000 bytes', () => {
  expectWithinSizeLimit(['Most recently changed first']);
  expect(fs.statSync(requireBuild('single')).size - base).toBeLessThanOrEqual(2_000);
});
