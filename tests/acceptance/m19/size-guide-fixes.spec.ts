// Guide fixes acceptance: the single file stays small (AC-M19-29). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within AC-M14-27's
// overall limit. Revised 2026-12-24 (the user agreed): the slice has merged, so its own limits no longer apply. It met them when
// it was built: at most 371,000 bytes, and 1,300 more than before.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M19-29: dist-single/bridge-game.html, with the guide fixes in it, is within the overall limit', () => {
  expectWithinSizeLimit(['Want to start again?']);
});
