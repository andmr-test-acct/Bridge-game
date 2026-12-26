// The new toolbar (H+ Light): the single file stays small (AC-M23-91). No page is opened.
//
// *Revised 2026-12-26 (the user agreed):* 13,000 bytes, not 11,000.
// *Revised 2026-12-26 (the user agreed):* BEFORE follows `main`: 469,813 when the build started, now 473,239 with the sandbox's S3 (#137, #138;
// 706284f). When another PR merges first, measure `main` again and set it here: it's the only figure to change. The overall limit is raised separately and is tests/support/size.ts's; once this has merged, only that one
// is kept (docs/TESTING.md §6, "Size limits").
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { T } from './support/toolbar-words';

const BEFORE = 473_239;
const GROWTH = 13_000;

test('AC-M23-91: bridge-game.html, with the new toolbar in it, is at most 13,000 bytes larger', () => {
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  for (const text of ['mirror-tip', T.mirror.text, T.card.select]) expect(html.includes(text), `a build with "${text}"`).toBe(true);
  const bytes = fs.statSync(file).size;
  expect(bytes - BEFORE, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
