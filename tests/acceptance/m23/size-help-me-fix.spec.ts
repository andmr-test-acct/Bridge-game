// "Help me fix it": the single file stays small (AC-M23-51). No page is opened.
//
// Contract: dist-single/bridge-game.html is at most 4,500 bytes larger than before it, and within AC-M14-27's overall limit. 445,624 is `main` at 459eccc,
// with the play-test fixes in it. If the sandbox's S2 has merged by the time the build starts, measure `main` again and change BEFORE. Once this has
// merged, only the overall limit is kept (docs/TESTING.md §6, "Size limits").
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BEFORE = 445_624;
const GROWTH = 4_500;

test('AC-M23-51: bridge-game.html, with Help me fix it in it, is at most 4,500 bytes larger, and within the overall limit', () => {
  expectWithinSizeLimit(['fix-panel', 'fix-note', 'Help me fix it']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BEFORE, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
