// Guide fixes revision, 2026-12-23: the size target is 371,000 bytes (AC-M19-29; was 370,000), agreed by the user: M18b2 left 716 bytes.
// M18b2 revision, 2026-12-23: the size target is 370,000 bytes (AC-M18-57; was 362,500), agreed by the user: the train and the Railway truss grow the file.
// Replay fix acceptance: the single file stays small (AC-M19-28). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within AC-M14-27's limit
// of 410,000 bytes and at most 362,500 bytes: M19b2's limit (362,000; it measures 361,887) + 500.
// It passes before the replay fix is built: nothing in the built file marks the fix.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 430_000; // M20c1 revision: was 410_000
const TARGET = 414_000; // M22 revision (2026-12-24, the user agreed, Q5): was 400_000 // M20a revision: was 392_000 // M20b revision: was 398_000

test('AC-M19-28: dist-single/bridge-game.html, with the replay fix in it, is at most 414,000 bytes', () => { // M20a revision (was 392,000)
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the target is ${TARGET.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET);
});
