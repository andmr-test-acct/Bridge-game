// "Help me fix it": the single file stays small (AC-M23-51). No page is opened.
//
// Contract: dist-single/bridge-game.html is at most 4,500 bytes larger than before it, and within AC-M14-27's overall limit. Once this has merged, only
// the overall limit is kept (docs/TESTING.md §6, "Size limits").
// Revised 2026-12-25 (Help; the user agreed): BEFORE is the new Help (claude/bridge-help, 4960924), 447,501 bytes, which this is built on. It was
// 445,624, `main` at 459eccc.
// Revised 2026-12-25 (S2 merged, #129): BEFORE is main 6946b42 with the new Help (4960924), measured the same way, 450,468 bytes.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BEFORE = 450_468;
const GROWTH = 4_500;

test('AC-M23-51: bridge-game.html, with Help me fix it in it, is at most 4,500 bytes larger, and within the overall limit', () => {
  expectWithinSizeLimit(['fix-panel', 'fix-note', 'Help me fix it']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BEFORE, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
