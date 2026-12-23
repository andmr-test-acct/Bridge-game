// Replay fix acceptance: the single file stays small (AC-M19-28). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within AC-M14-27's limit
// of 370,143 bytes and at most M19b2's final limit + 500 bytes.
// PROVISIONAL until M19b2 has merged: 362,000 is the limit agreed for it on 2026-12-23. Set TARGET_M19B2 to its final limit then.
// It passes before the replay fix is built: nothing in the built file marks the fix.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 370_143;
const TARGET_M19B2 = 362_000;
const TARGET = TARGET_M19B2 + 500;

test('AC-M19-28: dist-single/bridge-game.html, with the replay fix in it, is at most M19b2’s limit + 500 bytes', () => {
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the target is ${TARGET.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET);
});
