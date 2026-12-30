// M32: the single file's size (AC-M32-09). No page is opened.
// BASE is bridge-game.html built from `main` dca1f1f, the main this milestone's tests were written on (639,563 bytes). If `main` has moved when the
// build starts, the build re-measures it and changes BASE (the criterion says "at the start of the build"). Once M32 has merged, this growth limit goes
// and only the overall limit stays (docs/TESTING.md §6).
import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BASE = 639_563;

test('AC-M32-09: bridge-game.html, with the result’s lines and links, is at most 4,000 bytes bigger than main, and within the overall limit', () => {
  expectWithinSizeLimit(['Hardest-working piece', 'What does this mean?']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BASE, `${bytes} bytes against ${BASE}`).toBeLessThanOrEqual(4_000);
});
