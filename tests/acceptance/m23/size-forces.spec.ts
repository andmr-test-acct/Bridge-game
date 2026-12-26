// Force Analysis's simple view and the stripes: the single file stays small (AC-M23-75). No page is opened. One limit for both slices together.
//
// Revised 2026-12-26 (AC-M23-91): Force Analysis has merged, so only the overall limit is kept (docs/TESTING.md §6, "Size limits").
import { test } from '@playwright/test';
import { expectWithinSizeLimit } from '../../support/size';

test('AC-M23-75: bridge-game.html, with the stripes and the strip in it, is within the overall limit', () => {
  expectWithinSizeLimit(['forces-panel', 'Stretched or squeezed?', 'From your test']);
});
