// M19a slice 2 acceptance: the shipped single file stays small (AC-M19-08, the size half). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within
// AC-M14-27's limit of 370,143 bytes and, after M19a, at most 348,663 bytes (main's measured 345,663 + 3,000; revised
// 2026-12-22, the user agreed: it was 348,165, from a wrong figure for M18b3).
// The size itself passes before M19a is built. So that the test can't pass without the feature, it first checks that the
// file measured is one with M19a's two toolbar buttons in it.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 370_143;
const TARGET_M19A = 348_663;

test('AC-M19-08: dist-single/bridge-game.html, with Erase and Lay road in it, is at most 348,663 bytes and within the 370,143 limit', () => {
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  expect(html.includes('tool-erase'), 'fixture check: a build with Erase').toBe(true);
  expect(html.includes('lay-road'), 'fixture check: a build with Lay road').toBe(true);
  const bytes = fs.statSync(file).size;
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the target is ${TARGET_M19A.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET_M19A);
});
