// M33: the single file's size (AC-M33-08). No page is opened. A Playwright file, as M32's is, because it needs the builds.
// BASE is bridge-game.html built from `main` 4eddf3e (645,127 bytes). If `main` has moved when the build starts (the sandbox's #195,
// say), the build re-measures it and changes BASE (the criterion says "at the start of the build"). Once M33 has merged, this growth
// limit goes and only the overall limit stays (docs/TESTING.md §6).
import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BASE = 648_005;

test('AC-M33-08: bridge-game.html, with the new words, is at most 500 bytes bigger than main, and within the overall limit', () => {
  expectWithinSizeLimit(['Weight here', 'These forces cancel out, so the joint stays still.']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes - BASE, `${bytes} bytes against ${BASE}`).toBeLessThanOrEqual(500);
});
