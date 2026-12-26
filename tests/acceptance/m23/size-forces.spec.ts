// Force Analysis's simple view and the stripes: the single file stays small (AC-M23-75). No page is opened. One limit for both slices together.
//
// BEFORE is `main` at 13d5842, with the sandbox's win panel fix (revised 2026-12-25, the user agreed; was 459,289). Measure `main` again when the build starts. *Revised 2026-12-25 (measured from a full rough version; the user agreed):* 10,500, not 5,000. Once this has merged, only the
// overall limit is kept (docs/TESTING.md §6, "Size limits").
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BEFORE = 459_356;
const GROWTH = 10_500;

test('AC-M23-75: bridge-game.html, with the stripes and the strip in it, is at most 10,500 bytes larger, and within the overall limit', () => {
  expectWithinSizeLimit(['forces-panel', 'Stretched or squeezed?', 'From your test']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BEFORE, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
