// M23's play-test fixes: the single file stays small (AC-M23-31). No page is opened.
//
// Contract: dist-single/bridge-game.html is at most 5,000 bytes larger than before the fixes, and within AC-M14-27's overall limit. Once they
// have merged, only the overall limit is kept (docs/TESTING.md §6, "Size limits"). 440,641 is slice 2 as built, at e31ccd9 (2026-12-25).
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BEFORE = 440_641;
const GROWTH = 5_000;

test('AC-M23-31: bridge-game.html, with the badge’s card and the demo’s Back in it, is at most 5,000 bytes larger, and within the overall limit', () => {
  expectWithinSizeLimit(['badge-ok', 'demo-back']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BEFORE, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
