// M20c1 acceptance: the single file stays small (AC-M20-06). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within AC-M14-27's
// overall limit. Revised 2026-12-24 (the user agreed): the slice has merged, so its own limits no longer apply. It met them when
// it was built: at most 386,500 bytes, and 16,000 more than before.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M20-06: dist-single/bridge-game.html, with the new opening in it, is within the overall limit', () => {
  expectWithinSizeLimit(['menu-continue', 'screen-scenery']);
});
