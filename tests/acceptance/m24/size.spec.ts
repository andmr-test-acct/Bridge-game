// M24 (AC-M24-09): the single file stays small, with the four fixes in it. No page is opened.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

/** `main` at e1a9654, before M24. */
const BEFORE = 559_208;

test('AC-M24-09: at most 2,500 bytes more than main, and within the overall limit', () => {
  expectWithinSizeLimit(['Moving around', 'Some cables go slack']);
  expect(fs.statSync(requireBuild('single')).size).toBeLessThanOrEqual(BEFORE + 2_500);
});
