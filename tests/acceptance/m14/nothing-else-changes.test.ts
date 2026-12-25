// Revised 2026-12-25 (M23, Help me fix it; the user agreed): the cards' titles are new and their fixes went, so of the diagnosis only the rule and the
// variant are compared. The rest of the text is m13/cards.test.ts's and m18/stone-cards-unchanged.test.ts's.
// M19b1 revision, 2026-12-22: First crossing's road-only wrong attempt has a new card (bare-road, AC-M19-12); its other fields still compare.
// Revised 2026-12-16 for M16 (AC-M16-05 and 06): River crossing and Heavy river were redesigned on purpose, so they are left out like Soft ground; the other seven must match.
// Revised 2026-12-24 (carriages stop with the engine): Last crossing's wrong attempt has a new `frames` hash. Only the moments after its loss
// changed: the second truck no longer drives into the first one, left hanging off the edge.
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
    // Revised 2026-12-17 (same physics on every device, PR #51; the user agreed): re-recorded from the same-physics build.
    expect(WANT.commit).toBe('1e5efb0');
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
    // Revised 2026-12-16 (M15): Soft ground was redesigned on purpose (AC-M15-05), so it's left out; the other nine must match.
    const CHANGED_SINCE = ['soft-ground', 'river-crossing', 'heavy-river'];
    // M23 revision: the card's hash and the entry's overall hash are left out, and its title.
    const entry = (e: Baseline['levels'][string]['reference']) => {
      if (!e) return e;
      const { diagnosis: _d, ...fields } = e.fields;
      return { ...e, fields, summary: { ...e.summary, diagnosis: e.summary.diagnosis?.split(': ')[0] ?? null }, hash: '' };
    };
    // M19b1 revision: First crossing's wrong attempt is the road on its own, which now gets the bare-road card (AC-M19-12). Its
    // diagnosis and overall hash are left out; cost, Force Analysis, SimResult, vehicle states and frames still compare.
    expect(got.levels['first-crossing'].wrong!.summary.diagnosis).toMatch(/^mechanism\/bare-road: /); // M19b1 and M23 revisions
    const bare = (e: Baseline['levels'][string]['wrong']) => { // M19b1 revision
      if (!e) return e; // M19b1 revision
      const { diagnosis: _d, ...fields } = e.fields; // M19b1 revision
      const { diagnosis: _s, ...summary } = e.summary; // M19b1 revision
      return { ...e, fields, summary: summary as typeof e.summary, hash: '' }; // M19b1 revision (cast: types only, agreed 2026-12-22)
    }; // M19b1 revision
    const others = (levels: Baseline['levels']) =>
      Object.fromEntries(
        Object.entries(levels)
          .filter(([id]) => !CHANGED_SINCE.includes(id))
          .map(([id, l]) => [id, { ...l, reference: entry(l.reference), wrong: id === 'first-crossing' ? bare(l.wrong) : entry(l.wrong) }]), // M19b1 revision
      );
    const levelsOnly = (b: Baseline) => ({ ...b, levels: others(b.levels), fixtures: {} });
    const diff = firstDifference(levelsOnly(WANT), levelsOnly(got));
    expect(diff, diff ?? '').toBeNull();
    expect(others(got.levels)).toEqual(others(WANT.levels));
  });

  it('AC-M14-28: the ten validation fixtures’ reports (without the scenery checks) equal the M13 build’s', () => {
    expect(Object.keys(got.fixtures).length, 'fixture check: ten fixtures captured').toBe(10);
    const diff = firstDifference({ ...WANT, levels: {} }, { ...got, levels: {} });
    expect(diff, diff ?? '').toBeNull();
    expect(got.fixtures).toEqual(WANT.fixtures);
  });
});
