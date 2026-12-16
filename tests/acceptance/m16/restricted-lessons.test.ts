// M16a acceptance: the restricted runs and the lesson check cover the piers (AC-M16-04).
//
// Contract (docs/acceptance/M16-pier-placement.md, Conventions "Restricted runs", "calibrate-check", "Lessons"):
//   src/core/level.ts        RESTRICTED_RUN_IDS gains 'one-pier', 'two-piers', 'deep-pier', 'no-pier-no-steel'; 'pier-with'
//                            stays a valid key (older files), but no level names it.
//   src/validation/restricted.ts
//     RESTRICTED_RUNS['river-crossing'] = ['pier-without', 'one-pier', 'deep-pier']
//     RESTRICTED_RUNS['heavy-river']    = ['pier-without', 'one-pier', 'two-piers', 'deep-pier', 'no-pier-no-steel']
//     runOptions(level, run): 'pier-without' = { piers: [] }; 'deep-pier' = { piers: [the slot with the lowest bottomY] } (a
//       tie: the first in pierSlots); 'no-pier-no-steel' = { materials: road and wood, pier: 'without', start: 'mesh' }.
//     runRestricted(level, 'one-pier' | 'two-piers', …): the cheapest of { piers: set } over every set of that size that
//       fits the budget (as `choose` does); the set is the stored design's `piers`.
//   src/validation/lessons.ts  keepsTo(level, run, design): one-pier exactly one pier, two-piers exactly two, deep-pier
//       exactly the deepest slot, pier-without and no-pier-no-steel none (the last: road and wood only). LESSONS as below.
//   `npm run lessons -- <id>` prints those rows, and every row passes on the bundled levels. A bundled level's stored
//   results are re-checked by `calibrate-check` (CI's calibration job; not run here: it takes minutes).
import { describe, expect, it } from 'vitest';
import type { LevelSpec, RestrictedResult } from '../../../src/core/level';
import { RESTRICTED_RUN_IDS } from '../../../src/core/level';
import { LEVELS } from '../../../src/levels';
import { LESSONS, keepsTo, lessonRows, lessonVerdict, storedCost, type RunRef } from '../../../src/validation/lessons';
import { RESTRICTED_RUNS, runOptions, runRestricted, runsFor } from '../../../src/validation/restricted';
import { byId } from '../../support/level-ids';
import { npmScript } from '../../support/validation';
import { anchorIdsOf, bedLevel, designFixture, probed, readFixture, smallRaw, within, type RiverId } from './support/m16';
import { parseDesign } from '../../../src/core/design';
import { loadLevel } from '../../../src/core/level-schema';

const RIVER_RUNS = ['pier-without', 'one-pier', 'deep-pier'];
const HEAVY_RUNS = ['pier-without', 'one-pier', 'two-piers', 'deep-pier', 'no-pier-no-steel'];
const keeps = (l: LevelSpec, run: string, d: ReturnType<typeof designFixture>) => keepsTo(l, run as RunRef, d);

describe('AC-M16-04: the run keys', () => {
  it('AC-M16-04: RESTRICTED_RUN_IDS has the four new keys, and pier-with is still a valid key for older files', () => {
    for (const k of ['one-pier', 'two-piers', 'deep-pier', 'no-pier-no-steel', 'pier-with', 'pier-without', 'rock-anchors', 'no-cable', 'no-steel']) {
      expect(RESTRICTED_RUN_IDS as readonly string[], k).toContain(k);
    }
  });

  it('AC-M16-04: each river names its runs, and none names pier-with', () => {
    expect(RESTRICTED_RUNS['river-crossing']).toEqual(RIVER_RUNS);
    expect(RESTRICTED_RUNS['heavy-river']).toEqual(HEAVY_RUNS);
    expect(runsFor('heavy-river')).toEqual(HEAVY_RUNS);
    for (const [id, runs] of Object.entries(RESTRICTED_RUNS)) expect(runs, id).not.toContain('pier-with');
  });
});

describe('AC-M16-04: what each run means', () => {
  it('AC-M16-04: runOptions: pier-without buys no pier, deep-pier the slot with the lowest bottomY, no-pier-no-steel is road and wood from the mesh with no pier', () => {
    for (const id of ['river-crossing', 'heavy-river'] as const) {
      const l = bedLevel(id);
      expect(runOptions(l, 'pier-without'), id).toMatchObject({ piers: [] });
      expect(runOptions(l, 'deep-pier'), `${id}: P1 stands in the deepest water`).toMatchObject({ piers: ['P1'] });
    }
    const h = runOptions(bedLevel('heavy-river'), 'no-pier-no-steel') as { materials?: string[]; pier?: string; start?: string };
    expect([...(h.materials ?? [])].sort()).toEqual(['road', 'wood']);
    expect([h.pier, h.start]).toEqual(['without', 'mesh']);
  });

  it('AC-M16-04: deep-pier on a tie takes the first slot in pierSlots (the small level\'s slots are equally deep)', () => {
    const l = loadLevel(smallRaw()) as LevelSpec;
    expect(runOptions(l, 'deep-pier')).toMatchObject({ piers: ['P1'] });
  });

  it('AC-M16-04: keepsTo on River crossing: one-pier exactly one pier, deep-pier exactly P1, pier-without none', () => {
    const l = bedLevel('river-crossing');
    const none = designFixture(l, 'designs/river-crossing-no-pier.json');
    const best = designFixture(l, 'designs/river-crossing-best.json');
    const deep = designFixture(l, 'designs/river-crossing-deep-pier.json');
    const two = designFixture(l, 'designs/river-crossing-two-piers.json');
    expect([none, best, deep, two].map((d) => (d.piers ?? []).length), 'fixture check').toEqual([0, 1, 1, 2]);
    expect([none, best, deep, two].map((d) => keeps(l, 'pier-without', d))).toEqual([true, false, false, false]);
    expect([none, best, deep, two].map((d) => keeps(l, 'one-pier', d))).toEqual([false, true, true, false]);
    expect([none, best, deep, two].map((d) => keeps(l, 'deep-pier', d))).toEqual([false, false, true, false]);
    expect([none, best, deep, two].map((d) => keeps(l, 'two-piers', d))).toEqual([false, false, false, true]);
  });

  it('AC-M16-04: keepsTo on Heavy river: two-piers exactly two, no-pier-no-steel no pier and no steel or cable', () => {
    const l = bedLevel('heavy-river');
    const best = designFixture(l, 'designs/heavy-river-best.json'); // P2 + P5, all wood
    const one = designFixture(l, 'designs/heavy-river-one-pier.json'); // P3
    const steelNoPier = designFixture(l, 'designs/heavy-river-no-pier.json'); // steel and cable, no pier
    // Revised 2026-12-16 (M16a build; the user agreed): the wrong-attempt file holds the design under `design`.
    const woodNoPier = parseDesign(JSON.stringify(readFixture<{ design: unknown }>('wrong/heavy-river.json').design), { anchorIds: anchorIdsOf(l) }); // road and wood, no pier
    expect([best, one, steelNoPier, woodNoPier].map((d) => (d.piers ?? []).length), 'fixture check').toEqual([2, 1, 0, 0]);
    expect(steelNoPier.members.some((m) => m.material === 'steel' || m.material === 'cable'), 'fixture check: steel or cable is used').toBe(true);
    expect(woodNoPier.members.every((m) => m.material === 'road' || m.material === 'wood'), 'fixture check: wood only').toBe(true);
    expect([best, one, steelNoPier, woodNoPier].map((d) => keeps(l, 'two-piers', d))).toEqual([true, false, false, false]);
    expect([best, one, steelNoPier, woodNoPier].map((d) => keeps(l, 'one-pier', d))).toEqual([false, true, false, false]);
    expect([best, one, steelNoPier, woodNoPier].map((d) => keeps(l, 'pier-without', d))).toEqual([false, false, true, true]);
    expect([best, one, steelNoPier, woodNoPier].map((d) => keeps(l, 'no-pier-no-steel', d))).toEqual([false, false, false, true]);
    expect(keeps(l, 'deep-pier', designFixture(l, 'designs/heavy-river-deep-pier.json'))).toBe(true);
    expect(keeps(l, 'deep-pier', one)).toBe(false);
  });

  it('AC-M16-04: runRestricted on the small level: one-pier buys one slot, two-piers both, deep-pier P1', () => {
    const l = loadLevel(smallRaw()) as LevelSpec;
    const go = (run: string) => runRestricted(l, run as never, { seed: 1, steps: 5 });
    const piers = (run: string) => go(run).best?.design.piers ?? null;
    expect(piers('two-piers')).toEqual(['P1', 'P2']);
    expect(piers('deep-pier')).toEqual(['P1']);
    expect(piers('one-pier')?.length).toBe(1);
  }, 180_000);
});

describe('AC-M16-04: the lesson rows', () => {
  it('AC-M16-04: River crossing: "A pier, or a longer span?" (choice) and "Where to put the pier" (matters, dearer: without)', () => {
    expect(LESSONS['river-crossing']).toEqual([
      { lesson: 'A pier, or a longer span?', kind: 'choice', with: 'one-pier', without: 'pier-without' },
      { lesson: 'Where to put the pier', kind: 'matters', with: 'one-pier', without: 'deep-pier', dearer: 'without' },
    ]);
  });

  it('AC-M16-04: Heavy river: five rows, the last one "Without a pier, the heavy truck needs steel"', () => {
    expect(LESSONS['heavy-river']).toEqual([
      { lesson: 'No pier, or one?', kind: 'choice', with: 'one-pier', without: 'pier-without' },
      { lesson: 'One pier, or two?', kind: 'choice', with: 'two-piers', without: 'one-pier' },
      { lesson: 'No pier, or two?', kind: 'choice', with: 'two-piers', without: 'pier-without' },
      { lesson: 'Where to put the pier', kind: 'matters', with: 'one-pier', without: 'deep-pier', dearer: 'without' },
      { lesson: 'Without a pier, the heavy truck needs steel', kind: 'matters', with: 'pier-without', without: 'no-pier-no-steel', dearer: 'without' },
    ]);
  });

  it('AC-M16-04: the probed numbers pass the thresholds (the table of targets); a sanity check of the criteria, not of the build', () => {
    const rows: [string, 'choice' | 'matters', number, number | null, string, number | null][] = [
      ['A pier, or a longer span?', 'choice', 6212, 6809, 'passes', 10],
      ['Where to put the pier (River crossing)', 'matters', 6212, 7252, 'passes', 17],
      ['No pier, or one?', 'choice', 8549, 9358, 'passes', 9],
      ['One pier, or two?', 'choice', 8503, 8549, 'passes', 1],
      ['No pier, or two?', 'choice', 8503, 9358, 'passes', 10],
      ['Where to put the pier (Heavy river)', 'matters', 8549, 9645, 'passes', 13],
      ['Without a pier, the heavy truck needs steel', 'matters', 9358, null, 'passes', null],
    ];
    for (const [name, kind, a, b, verdict, diff] of rows) expect(lessonVerdict(kind, a, b), name).toEqual({ verdict, difference: diff });
  });
});

describe('AC-M16-04: the stored results on the bundled levels', () => {
  const stored = (id: RiverId) => (byId(LEVELS, id) as LevelSpec).calibration!;
  const runs = (id: RiverId) => (stored(id).restricted ?? {}) as Record<string, RestrictedResult>;

  it('AC-M16-04: each river stores exactly its runs (no pier-with), found or not, with a design that keeps to its run', () => {
    for (const [id, names] of [['river-crossing', RIVER_RUNS], ['heavy-river', HEAVY_RUNS]] as [RiverId, string[]][]) {
      const level = byId(LEVELS, id) as LevelSpec;
      expect(Object.keys(runs(id)).sort(), id).toEqual([...names].sort());
      for (const [run, r] of Object.entries(runs(id))) {
        if (r.design === null) {
          expect(r.bestCost, `${id} ${run}: no design means no cost`).toBeNull();
          continue;
        }
        expect(keepsTo(level, run as RunRef, r.design), `${id} ${run}: the stored design keeps to the run`).toBe(true);
        expect(r.bestCost, `${id} ${run}`).not.toBeNull();
      }
    }
  });

  it('AC-M16-04: Heavy river\'s no-pier-no-steel run finds no design (the steel lesson), and its other runs do', () => {
    const r = runs('heavy-river');
    expect(r['no-pier-no-steel']).toMatchObject({ bestCost: null, design: null });
    for (const k of ['pier-without', 'one-pier', 'two-piers', 'deep-pier']) expect(r[k].bestCost, k).not.toBeNull();
  });

  it('AC-M16-04: the stored costs are near the probed ones (within 10%): the build\'s own calibration may differ a little', () => {
    for (const id of ['river-crossing', 'heavy-river'] as const) {
      const p = probed(id);
      expect(within(stored(id).bestCost, (p.runs.level as { cost: number }).cost, 0.1), `${id} level: ${stored(id).bestCost}`).toBe(true);
      for (const [run, r] of Object.entries(runs(id))) {
        const want = p.runs[run];
        const cost = typeof want === 'object' && want !== null ? want.cost : want;
        if (cost === null || cost === undefined || r.bestCost === null) continue;
        expect(within(r.bestCost, cost, 0.1), `${id} ${run}: ${r.bestCost} against probed ${cost}`).toBe(true);
      }
    }
  });

  it('AC-M16-04: every lesson row passes on the stored results (the level files\' own numbers)', () => {
    for (const id of ['river-crossing', 'heavy-river'] as const) {
      const level = byId(LEVELS, id) as LevelSpec;
      const rows = lessonRows(1, level, []);
      expect(rows.map((r) => r.lesson), id).toEqual(LESSONS[id].map((c) => c.lesson));
      for (const row of rows) expect(row.verdict, `${id}: ${row.lesson} (${row.with} against ${row.without})`).toMatchObject({ verdict: 'passes' });
    }
  });

  it('AC-M16-04: the stored cost of each run is what storedCost reads', () => {
    const level = byId(LEVELS, 'heavy-river') as LevelSpec;
    expect(storedCost(level, 'one-pier')).toBe(runs('heavy-river')['one-pier'].bestCost);
    expect(storedCost(level, 'no-pier-no-steel')).toBeNull();
  });
});

describe('AC-M16-04: npm run lessons prints the rows', () => {
  const rowsOf = (out: string) => out.split('\n').filter((l) => l.trim());

  it('AC-M16-04: River crossing: two rows, each passing, with both costs', () => {
    const r = npmScript('lessons', ['river-crossing'], 60_000);
    expect(r.status, r.stderr).toBe(0);
    const lines = rowsOf(r.stdout);
    expect(lines[0]).toMatch(/Level.*Lesson.*With.*Without.*Difference.*Verdict/);
    expect(lines.slice(1), r.stdout).toHaveLength(2);
    expect(lines[1]).toContain('A pier, or a longer span?');
    expect(lines[2]).toContain('Where to put the pier');
    for (const l of lines.slice(1)) {
      expect(l, l).toMatch(/\$[\d,]+/);
      expect(l, l).toContain('passes');
    }
    expect(lines[1], 'a choice shows how far apart').toMatch(/\d+% apart/);
    expect(lines[2], 'a lesson that matters shows how much dearer').toMatch(/\+\d+%/);
  });

  it('AC-M16-04: Heavy river: five rows, each passing; the steel row\'s dearer side has no design', () => {
    const r = npmScript('lessons', ['heavy-river'], 60_000);
    expect(r.status, r.stderr).toBe(0);
    const lines = rowsOf(r.stdout).slice(1);
    expect(lines.map((l) => ['No pier, or one?', 'One pier, or two?', 'No pier, or two?', 'Where to put the pier', 'Without a pier, the heavy truck needs steel'].find((n) => l.includes(n)))).toEqual([
      'No pier, or one?',
      'One pier, or two?',
      'No pier, or two?',
      'Where to put the pier',
      'Without a pier, the heavy truck needs steel',
    ]);
    for (const l of lines) expect(l, l).toContain('passes');
    expect(lines[4]).toContain('no design');
    expect(r.stdout).not.toMatch(/"joints"|"members"/);
  });
});
