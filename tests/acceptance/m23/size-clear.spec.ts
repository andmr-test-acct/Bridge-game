// "Clear and honest": the single file stays small (AC-M23-60). No page is opened.
//
// Contract: dist-single/bridge-game.html is at most 4,500 bytes larger than `main` when the build starts, and within AC-M14-27's overall limit. BEFORE is
// `main` at 9209742: the build measures it again and puts the new figure here. Once this has merged, only the overall limit is kept (docs/TESTING.md §6).
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';
import { CLEAR } from './support/clear';

const BEFORE = 454_938;
const GROWTH = 4_500;

test('AC-M23-60: bridge-game.html, with Clear and honest in it, is at most 4,500 bytes larger, and within the overall limit', () => {
  expectWithinSizeLimit([CLEAR.bar.dear, 'Put a joint inside the circle first', CLEAR.badge.unlock, CLEAR.level3Hint2]);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BEFORE, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
