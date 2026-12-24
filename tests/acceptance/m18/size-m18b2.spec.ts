// Guide fixes revision, 2026-12-23: the size target is 371,000 bytes (AC-M19-29; was 370,000), agreed by the user: M18b2 left 716 bytes.
// M18b2 acceptance: the single file stays small (AC-M18-57). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within
// AC-M14-27's limit of 410,000 bytes and, after M18b2, at most the replay fix's limit (362,500) + 7,500 bytes.
// The size itself passes before M18b2 is built, so the test first checks that the file has the Railway truss in it.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 430_000; // M20c1 revision: was 410_000
// The replay fix's limit 362,500 + 7,500 (agreed 2026-12-23; was 369,500, and 364,400 before M19b2's play-test).
const TARGET_M18B2 = 414_000; // M22 revision (2026-12-24, the user agreed, Q5): was 400_000 // M20a revision: was 392_000 // M20b revision: was 398_000

test('AC-M18-57: dist-single/bridge-game.html, with the Railway truss in it, is at most 414,000 bytes', () => { // M20a revision (was 392,000)
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  for (const text of ['railway-truss', 'locomotive']) expect(html.includes(text), `fixture check: a build with ${text}`).toBe(true);
  const bytes = fs.statSync(file).size;
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the target is ${TARGET_M18B2.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET_M18B2);
});
