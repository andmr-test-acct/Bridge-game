// M19b2 revision, 2026-12-22: the size target is 356,898 bytes (M19b1 measured 352,898 + 4,000, AC-M19-21). Was 353,338.
// M19b1 acceptance: the single file stays small (AC-M19-15). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within
// AC-M14-27's limit of 370,143 bytes and, after M19b1, at most 353,338 bytes (M19a measured 348,338 + 5,000).
// The size itself passes before M19b1 is built. So that the test can't pass without the feature, it first checks that the
// file measured is one with M19b1's new controls in it.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 370_143;
const TARGET_M19B1 = 356_898; // M19b2 revision: was 353_338

test('AC-M19-15: dist-single/bridge-game.html, with M19b1 in it, is at most 356,898 bytes and within the 370,143 limit', () => { // M19b2 revision
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  for (const id of ['hint-why-toggle', 'analysis-prompt', 'analysis-mode-note']) expect(html.includes(id), `fixture check: a build with ${id}`).toBe(true);
  const bytes = fs.statSync(file).size;
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; the target is ${TARGET_M19B1.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET_M19B1);
});
