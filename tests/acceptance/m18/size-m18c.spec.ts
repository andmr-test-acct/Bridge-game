// M18c acceptance: the single file stays small (AC-M18-62). No page is opened.
//
// Contract: dist-single/bridge-game.html (npm run build:single, built by the acceptance run's global setup) is within AC-M14-27's overall
// limit of 430,000 bytes, at most 416,000 after M18c, and at most 15,600 bytes larger than main before the slice.
// The size itself passes before M18c is built, so the test first checks that the file has the three levels in it.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

const LIMIT = 430_000;
const TARGET_M18C = 416_000;
const GROWTH_M18C = 15_600;
// FOR THE BUILD: measure main again before you start, with M20b in it. This is main with M20a (c985bc5), measured 2026-12-23.
const MAIN_BEFORE_M18C = 395_071;

test('AC-M18-62: dist-single/bridge-game.html, with the three levels in it, is at most 416,000 bytes and 15,600 more than before', () => {
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  for (const text of ['covered-truss', 'tied-arch', 'steel-arch']) expect(html.includes(text), `fixture check: a build with ${text}`).toBe(true);
  const bytes = fs.statSync(file).size;
  const n = `${bytes.toLocaleString('en-US')} bytes`;
  expect(bytes, `${n}; the overall limit is ${LIMIT.toLocaleString('en-US')}`).toBeLessThanOrEqual(LIMIT);
  expect(bytes, `${n}; the target is ${TARGET_M18C.toLocaleString('en-US')}`).toBeLessThanOrEqual(TARGET_M18C);
  expect(bytes, `${n}; at most ${GROWTH_M18C.toLocaleString('en-US')} more than ${MAIN_BEFORE_M18C.toLocaleString('en-US')}`).toBeLessThanOrEqual(MAIN_BEFORE_M18C + GROWTH_M18C);
});
