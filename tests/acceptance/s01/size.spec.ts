import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';

// main c985bc5bab8d46009c2d1ebae09c9cd133b60494. The build session refreshes this
// after each main merge and records both clean builds in docs/sandbox/STATUS.md.
const MAIN_BYTES = 395_071;
const LIMIT = 430_000;

function singleFileBytes(): number {
  return fs.statSync(requireBuild('single')).size;
}

test('AC-S1-08: both single-file measurements are non-empty', () => {
  expect(MAIN_BYTES).toBeGreaterThan(0);
  expect(singleFileBytes()).toBeGreaterThan(0);
});

test('AC-S1-08: bridge-game.html grows by at most zero bytes over main', () => {
  const bytes = singleFileBytes();
  expect(bytes, `${bytes} bytes, main was ${MAIN_BYTES}`).toBeLessThanOrEqual(MAIN_BYTES);
});

test('AC-S1-08: bridge-game.html stays within 430,000 bytes overall', () => {
  expect(singleFileBytes()).toBeLessThanOrEqual(LIMIT);
});
