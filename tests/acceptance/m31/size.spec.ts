// M31: the single file's size (AC-M31-04). No page is opened.
// BASE is bridge-game.html built from `main` 65d916d, the main this milestone's tests were written on (639,389 bytes). If `main` has moved when the
// build starts, the build re-measures it and changes BASE (the criterion says "when the build starts"). Once M31 has merged, this growth limit goes and
// only the overall limit stays (docs/TESTING.md §6).
import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BASE = 639_389;

test('AC-M31-04: bridge-game.html, with the support record, is at most 500 bytes bigger than main, and within the overall limit', () => {
  expectWithinSizeLimit(['supportPeaks']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BASE, `${bytes} bytes against ${BASE}`).toBeLessThanOrEqual(500);
});
