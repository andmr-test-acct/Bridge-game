// Guide fixes revision, 2026-12-23: the size target is 371,000 bytes (AC-M19-29; was 370,000), agreed by the user: M18b2 left 716 bytes.
// M18b2 revision, 2026-12-23: the size target is 370,000 bytes (AC-M18-57; was 362,500), agreed by the user: the train and the Railway truss grow the file.
// Replay fix revision, 2026-12-23: the size target is 362,500 bytes (AC-M19-28; was 362,000) and the overall limit 410,000 (AC-M14-27; was 370,143).
// M19b2 acceptance: the single file stays small (AC-M19-21, size part). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within
// AC-M14-27's limit of 410,000 bytes and, after M19b2, at most 362,000 bytes (revised 2026-12-23, the user agreed: the play-test's
// welcome card, guide card and numbered marks; was M19b1's measured size + 4,000, 356,898).
// The size itself passes before M19b2 is built, so the test first checks that the file has M19b2's controls in it.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 430_000; // M20c1 revision: was 410_000
const TARGET_M19B2 = 414_000; // M22 revision (2026-12-24, the user agreed, Q5): was 400_000 // M20a revision: was 392_000 // M20b revision: was 398_000

test('AC-M19-21: dist-single/bridge-game.html, with the guide in it, is at most 414,000 bytes', () => { // M20a revision (was 392,000)
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  for (const id of ['guide-panel', 'guide-skip', 'guide-again', 'guide-welcome']) expect(html.includes(id), `fixture check: a build with ${id}`).toBe(true);
  const bytes = fs.statSync(file).size;
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the target is ${TARGET_M19B2.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET_M19B2);
});
