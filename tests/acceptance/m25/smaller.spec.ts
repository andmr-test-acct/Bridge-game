// M25 (AC-M25-09 to 11): the shipped builds leave out the level checker and the functions only tests call. No page is opened.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { requireBuild, type BuildKind } from '../../support/builds';
import { expectWithinSizeLimit } from '../../support/size';

/** `main` at 771f2a0, before M25. */
const BEFORE = 562_577;

/** Two of the checker's messages, and the functions only the test hook calls (their names survive minifying). */
const LEFT_OUT = ['soil anchors need a capacity', 'must be a list of polygons', 'layoutInfo', 'frameStats', 'resetFrameStats', 'setSceneryCache'];

/** Every script and page of a build, as one text. */
function text(kind: BuildKind): string {
  const at = requireBuild(kind);
  if (fs.statSync(at).isFile()) return fs.readFileSync(at, 'utf8');
  const files = (fs.readdirSync(at, { recursive: true }) as string[]).filter((f) => /\.(js|html)$/.test(f));
  return files.map((f) => fs.readFileSync(path.join(at, f), 'utf8')).join('\n');
}

for (const kind of ['single', 'prod'] as const)
  test(`AC-M25-09: the ${kind} build has no level checker and no test-only functions`, () => {
    const built = text(kind);
    expect(built.length, 'fixture check: a real build').toBeGreaterThan(100_000);
    expect(LEFT_OUT.filter((s) => built.includes(s))).toEqual([]);
  });

test('AC-M25-10: the test build still has both', () => {
  const built = text('test');
  expect(LEFT_OUT.filter((s) => !built.includes(s))).toEqual([]);
});

test('AC-M25-11: at least 13,000 bytes smaller than main, and within the overall limit', () => {
  expectWithinSizeLimit();
  expect(fs.statSync(requireBuild('single')).size).toBeLessThanOrEqual(BEFORE - 13_000);
});
