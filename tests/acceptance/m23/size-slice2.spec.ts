// M23 slice 2: the single file stays small (AC-M23-18). No page is opened.
//
// Contract: dist-single/bridge-game.html is at most 11,000 bytes larger than with slice 1 alone, and within AC-M14-27's overall limit. Once the
// slice has merged, only the overall limit is kept (docs/TESTING.md §6, "Size limits").
//
// Revised 2026-12-24 (the user agreed; was 7,500: a trial with everything in it adds 10,735).
// 431,652 is slice 1 in the tests chat's throwaway version. Measure the real one, before slice 2 starts, and put it here.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BEFORE_SLICE_2 = 431_652;
const GROWTH = 11_000;

test('AC-M23-18: bridge-game.html, with the demo, Help and the offer in it, is at most 11,000 bytes larger, and within the overall limit', () => {
  expectWithinSizeLimit(['demo-skip', 'help-learned', 'hint-offer-close']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BEFORE_SLICE_2, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
