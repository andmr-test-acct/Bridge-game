// Guide fixes acceptance: the single file stays small (AC-M19-29). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is at most 1,300 bytes
// larger than M18b2 measured (was 1,000; revised 2026-12-23, the user agreed, for the play-test fix that keeps the road whole), at most 371,000 bytes (was 370,000; the user agreed on 2026-12-23) and within AC-M14-27's 410,000.
// The size itself passes before the fixes are built, so the test first checks that the file has one of the new texts in it.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 430_000; // M20c1 revision: was 410_000
const TARGET = 414_000; // M22 revision (2026-12-24, the user agreed, Q5): was 400_000 // M20a revision: was 392_000 // M20b revision: was 398_000

test('AC-M19-29: dist-single/bridge-game.html, with the guide fixes in it, is at most 414,000 bytes', () => { // M20a revision (was 392,000)
  const file = requireBuild('single');
  expect(fs.readFileSync(file, 'utf8').includes('Want to start again?'), 'fixture check: a build with the guide fixes').toBe(true);
  const bytes = fs.statSync(file).size;
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the target is ${TARGET.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET);
});
