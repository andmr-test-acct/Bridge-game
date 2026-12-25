import { statSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

// Refresh with compare-size.sh whenever the build branch's merge base moves.
// After merge retire the growth assertion under docs/TESTING.md §6.
// Revised 2026-12-25 (the merge base moved with #128; the test asks for a refresh; the user agreed)
const base = { sha: '360f5c532ead07a2c8d68a51f01f9b682b6c592e', bytes: 422_671 };

test('AC-S2-08: the single file includes S2, grows by at most 3,000 bytes and stays within the overall limit', () => {
  const bytes = statSync(requireBuild('single')).size;
  const growth = bytes - base.bytes;
  expect(bytes).toBeGreaterThan(0);
  expect(growth, `${bytes} bytes, ${growth >= 0 ? '+' : ''}${growth} over ${base.sha}`).toBeLessThanOrEqual(3_000);
  expectWithinSizeLimit(['sandbox-free', 'Remix a level']);
});
