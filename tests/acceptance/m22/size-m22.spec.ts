// M22 acceptance: the single file stays small (AC-M22-08). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within AC-M14-27's
// overall limit. Revised 2026-12-24 (the user agreed that a merged slice's size test checks only the overall limit; M22 merged
// in #115): its own limits no longer apply. It met them when it was built: at most 414,000 bytes, and 13,500 more than main 78ba328.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M22-08: bridge-game.html, with the sandbox saves in it, is within the overall limit', () => {
  expectWithinSizeLimit(["Saved bridges can't be used here."]); // M34 revision
});
