// Force Analysis's simple view and the stripes: the single file stays small (AC-M23-75). No page is opened. One limit for both slices together.
//
// BEFORE is `main` at 9209742, and must be measured again when the build starts: "Clear and honest" is built first. Once this has merged, only the
// overall limit is kept (docs/TESTING.md §6, "Size limits").
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BEFORE = 454_938;
const GROWTH = 5_000;

test('AC-M23-75: bridge-game.html, with the stripes and the strip in it, is at most 5,000 bytes larger, and within the overall limit', () => {
  expectWithinSizeLimit(['forces-panel', 'Pulled or squeezed?', 'From your test']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BEFORE, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
