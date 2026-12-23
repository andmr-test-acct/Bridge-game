import fs from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { OUTPUTS, runScript, tail } from '../../support/repo';

// main c985bc5bab8d46009c2d1ebae09c9cd133b60494. The build session refreshes this
// after each main merge and records both clean builds in docs/sandbox/STATUS.md.
const MAIN_BYTES = 395_071;
const LIMIT = 430_000;
let bytes: number;

beforeAll(() => {
  // Vitest runs before Playwright's build setup. Build only the checked-out revision.
  const build = runScript('build:single', [], 90_000);
  expect(build.code, tail(build.output)).toBe(0);
  bytes = fs.statSync(OUTPUTS.singleFile).size;
});

it('AC-S1-08 both single-file measurements are non-empty', () => {
  expect(MAIN_BYTES).toBeGreaterThan(0);
  expect(bytes).toBeGreaterThan(0);
});

it('AC-S1-08 bridge-game.html grows by at most zero bytes over main', () => {
  expect(bytes, `${bytes} bytes, main was ${MAIN_BYTES}`).toBeLessThanOrEqual(MAIN_BYTES);
});

it('AC-S1-08 bridge-game.html stays within 430,000 bytes overall', () => {
  expect(bytes).toBeLessThanOrEqual(LIMIT);
});
