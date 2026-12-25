// M23's new Help: the single file stays small (AC-M23-38). No page is opened.
//
// Contract: dist-single/bridge-game.html is at most 3,000 bytes larger than `main` at 459eccc, 445,624 bytes (2026-12-25), and within AC-M14-27's
// overall limit. Once it has merged, only the overall limit is kept (docs/TESTING.md §6, "Size limits").
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BEFORE = 445_624;
const GROWTH = 3_000;

test('AC-M23-38: bridge-game.html, with the new Help and its demo in it, is at most 3,000 bytes larger, and within the overall limit', () => {
  expectWithinSizeLimit(['help-play-', 'Your first bridge']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BEFORE, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
