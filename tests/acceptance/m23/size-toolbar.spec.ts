// The new toolbar (H+ Light): the single file stays small (AC-M23-91). No page is opened.
//
// BEFORE is `main` at 3deb568 with Force Analysis's rough version (docs/design/force-analysis/rough.patch). Measure `main` again when the build starts, and
// set it here: it's the only figure to change. The overall limit is raised separately and is tests/support/size.ts's; once this has merged, only that one
// is kept (docs/TESTING.md §6, "Size limits").
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { T } from './support/toolbar-words';

const BEFORE = 469_590;
const GROWTH = 11_000;

test('AC-M23-91: bridge-game.html, with the new toolbar in it, is at most 11,000 bytes larger', () => {
  const file = requireBuild('single');
  const html = fs.readFileSync(file, 'utf8');
  for (const text of ['mirror-tip', T.mirror.text, T.card.select]) expect(html.includes(text), `a build with "${text}"`).toBe(true);
  const bytes = fs.statSync(file).size;
  expect(bytes - BEFORE, `${bytes} bytes: how much larger than before`).toBeLessThanOrEqual(GROWTH);
});
