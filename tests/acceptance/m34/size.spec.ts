// M34 size (AC-M34-08). Like every slice's size test it needs the built single file, so it's a Playwright file.
// M34 has merged, so only the overall limit is checked (docs/TESTING.md; the standing rule, the user agreed 2026-12-24).
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M34-08: the single file is within the overall limit', () => {
  expectWithinSizeLimit(['Save a copy to Create', 'Try in Survive']);
});
