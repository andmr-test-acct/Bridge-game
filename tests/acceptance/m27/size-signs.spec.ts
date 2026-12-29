// M27 slice B's size (the criteria: at most 3,000 bytes). Base: build:single of main a1d9e1ff (with S15), 570,643 bytes (measured 2026-12-29 after merging it).
// The next slice's build changes this to check only the overall limit (docs/TESTING.md).
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BASE = 570_643;

test('AC-M27-12: the single file holds the four signs, grows by at most 3,000 bytes and stays within the overall limit', () => {
  expectWithinSizeLimit(['menu-survive', 'Unlocked after Level 2']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; at most ${(BASE + 3_000).toLocaleString('en-US')}`).toBeLessThanOrEqual(BASE + 3_000);
});
