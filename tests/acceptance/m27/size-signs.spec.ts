// M27 slice B's size (the criteria: at most 3,000 bytes). Base: build:single of 7262f7c, 567,537 bytes (measured 2026-12-29).
// The next slice's build changes this to check only the overall limit (docs/TESTING.md).
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

const BASE = 567_537;

test('AC-M27-12: the single file holds the four signs, grows by at most 3,000 bytes and stays within the overall limit', () => {
  expectWithinSizeLimit(['menu-survive', 'Unlocked after Level 2']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes, `${bytes.toLocaleString('en-US')} bytes; at most ${(BASE + 3_000).toLocaleString('en-US')}`).toBeLessThanOrEqual(BASE + 3_000);
});
