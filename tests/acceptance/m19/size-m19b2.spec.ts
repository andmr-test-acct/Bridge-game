// M19b2 acceptance: the single file stays small (AC-M19-21). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within AC-M14-27's
// overall limit. Revised 2026-12-24 (the user agreed): the slice has merged, so its own limits no longer apply. It met them when
// it was built: at most 362,000 bytes.
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M19-21: dist-single/bridge-game.html, with the guide in it, is within the overall limit', () => {
  expectWithinSizeLimit(['guide-panel', 'guide-skip', 'guide-again', 'guide-welcome']);
});
