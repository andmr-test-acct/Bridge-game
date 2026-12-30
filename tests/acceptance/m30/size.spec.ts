// M30: the single file's size (AC-M30-09). No page is opened.
// BASE is bridge-game.html built from `main` 4627307, the main this milestone's tests were written on (635,694 bytes). If `main` has moved when the
// build starts, the build re-measures it and changes BASE (the criterion says "when the build starts"). Once M30 has merged, this growth limit goes and
// only the overall limit stays (docs/TESTING.md §6).
import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BASE = 635_694;

test('AC-M30-09: bridge-game.html, with the new Help, is at most 4,000 bytes bigger than main, and within the overall limit', () => {
  expectWithinSizeLimit(['help-play-', 'Reading the forces']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BASE, `${bytes} bytes against ${BASE}`).toBeLessThanOrEqual(4_000);
});
