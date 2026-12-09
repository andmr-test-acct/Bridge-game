// M14d acceptance, AC-M14-28: nothing else changes. The physics, the validation and the diagnosis are exactly as in the M13 build.
// Logic only (docs/acceptance/M14-visual-polish.md, "M14d", AC-M14-28 and Conventions).
//
// Contract: tests/support/m13-baseline.ts exports captureBaseline(root) (imports src/ by path under root, so it runs on M13's code
// unchanged) and firstDifference(want, got). tests/fixtures/m14d/m13-baseline.json was written once from a git worktree of 2eccf52
// (`npx tsx tests/support/m13-baseline.ts --root <worktree> --write`; it records the commit, the command and the date). It stores a
// readable summary and a hash per field of each entry. No production code is needed: this passes on the tree as it stands, and
// has to keep passing through M14d's build.
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { captureBaseline, firstDifference, type Baseline, type BaselineFile } from '../../support/m13-baseline';
import { REPO_ROOT } from '../../support/repo';

const WANT = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m14d/m13-baseline.json'), 'utf8')) as BaselineFile;
let got: Baseline;
beforeAll(async () => {
  got = await captureBaseline(REPO_ROOT);
}, 120_000);

describe('AC-M14-28: nothing else changes (against the M13 build, 2eccf52)', () => {
  it('AC-M14-28: fixture check: the baseline covers all ten bundled levels (reference and wrong attempt) and the ten validation fixtures', () => {
    expect(WANT.commit).toBe('2eccf52');
    const ids = BUNDLED_LEVEL_JSON.map((r) => (r as { id: string }).id);
    expect(ids).toHaveLength(10);
    for (const id of ids) {
      const l = WANT.levels[id];
      expect(l, `a baseline for ${id}`).toBeTruthy();
      expect(l.reference?.summary.outcome, `${id}: the reference wins`).toBe('win');
      expect(l.wrong?.summary.outcome, `${id}: the wrong attempt loses`).toBe('lose');
      expect(l.wrong?.summary.diagnosis, `${id}: a diagnosis for the loss`).toBeTruthy();
      expect(l.reference?.summary.frames, `${id}: frames through the play-on`).toBeGreaterThan(60);
    }
    expect(Object.keys(WANT.fixtures)).toHaveLength(10);
  });

  it('AC-M14-28: for all ten levels, validation (without the scenery checks), every reference and wrong attempt’s cost, Force Analysis worst case, SimResult, vehicle end states, frame hashes and diagnosis equal the M13 build’s', () => {
    expect(Object.keys(got.levels).length, 'fixture check: ten levels captured').toBe(10);
    const refs = Object.values(got.levels).filter((l) => l.reference && l.wrong).length;
    expect(refs, 'fixture check: a reference and a wrong attempt each').toBe(10);
    const levelsOnly = (b: Baseline) => ({ ...b, fixtures: {} });
    const diff = firstDifference(levelsOnly(WANT), levelsOnly(got));
    expect(diff, diff ?? '').toBeNull();
    expect(got.levels).toEqual(WANT.levels);
  });

  it('AC-M14-28: the ten validation fixtures’ reports (without the scenery checks) equal the M13 build’s', () => {
    expect(Object.keys(got.fixtures).length, 'fixture check: ten fixtures captured').toBe(10);
    const diff = firstDifference({ ...WANT, levels: {} }, { ...got, levels: {} });
    expect(diff, diff ?? '').toBeNull();
    expect(got.fixtures).toEqual(WANT.fixtures);
  });
});
