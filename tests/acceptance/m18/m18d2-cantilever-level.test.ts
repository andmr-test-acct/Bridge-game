// AC-M18-40. WORLD_LEVEL_JSON registers src/levels/world/cantilever.json as level eight; world/checks.ts gains
// WORLD_RESTRICTED_RUNS.cantilever = ['pier-without'] and its lesson row. Draft physics passes before the build; shipped data,
// lesson and calibration don't. No price or star is pinned (see docs/ideas/m18d2-criteria-check.md).
import { expect, it } from 'vitest';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { fixFor } from '../../../src/learning/fix';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { lessonsFor, lessonRows } from '../../../src/validation/lessons';
import { runsFor } from '../../../src/validation/restricted';
import { checkReference, costOf, heavierVehicles, runDesign } from '../../../src/validation/robustness';
import { playOut } from '../../support/diagnosis';
import { designIn } from './support/m18-stone';
import { expectCalibrated, NINE, shipped } from './support/m18d2';
import draft from '../../fixtures/m18/cantilever-draft.json';
import comparisons from '../../fixtures/m18/cantilever-comparisons.json';
import wrong from '../../fixtures/levels-wrong/cantilever.json';
import known from '../../fixtures/known-designs/cantilever.json';

const l = loadLevel(draft);
const ref = designIn(l, draft.reference);
const slow = { timeout: 90000 };
const id = 'cantilever';
const lesson = 'Reach out from the piers';

it('AC-M18-40: world level eight has the drafted gap, riverbed, pier slots, load and reference', () => {
  expect((WORLD_LEVEL_JSON as { id: string }[]).map(r => r.id).slice(0, 8)).toEqual(NINE.slice(0, 8));
  const { hints: _h, why: _w, description: _d, tags: _t, budget: _b, stars: _s, engineerCost: _e, ...fixed } = draft;
  expect(shipped(id)).toMatchObject(fixed);
  expect(shipped(id).pierSlots).toMatchObject([{ id: 'P1', water: 1.6, cost: 2200 }, { id: 'P2', water: 1.6, cost: 2200 }]);
});

it('AC-M18-40: the note, two hints and the Forth Bridge card', () => {
  const s = shipped(id);
  expect(s.description).toMatch(/two piers.*river.*reach out/i);
  expect(s.hints!.text).toHaveLength(2);
  expect(s.hints!.text[0]).toMatch(/both piers/i);
  expect(s.hints!.text[1]).toMatch(/deepest over the piers/i);
  expect(s.why).toMatch(/cantilever.*piers/i);
  expect(s.card).toMatchObject({
    name: 'Forth Bridge', place: 'Firth of Forth, Scotland', year: 'opened 1890', span: 'two main spans of 518 m',
    link: 'https://en.wikipedia.org/wiki/Forth_Bridge',
  });
  expect(s.card!.why).toMatch(/cantilever principle/i);
  expect(s.card!.more).toEqual(['Astoria–Megler Bridge, USA', 'Tokyo Gate Bridge, Japan']);
});

it('AC-M18-40: budget, stars and engineer’s cost follow from the stored best, and the reference passes in budget', slow, () => {
  expectCalibrated(shipped(id), 6, Math.min(...known.designs.map(k => k.cost)));
});

it('AC-M18-40: with no pier-free design in the budget, the lesson passes without a percentage', slow, () => {
  expect(runsFor(id)).toEqual(['pier-without']);
  expect(lessonsFor(id)).toEqual([{ lesson, kind: 'matters', with: 'level', without: 'pier-without', dearer: 'without' }]);
  const s = shipped(id);
  expect(s.calibration?.restricted?.['pier-without']?.bestCost ?? null).toBeNull();
  const [row] = lessonRows(8, s, known.designs.map(k => designIn(s, k.design)));
  expect(row).toMatchObject({ lesson, without: null, verdict: { verdict: 'passes', difference: null } });
  expect(row.with).toBeLessThanOrEqual(s.calibration!.bestCost);
});

it('AC-M18-40: the reference is $22,641, 75%, a robust win in 13.17 s, and a road piece buckles at 1.5× weight', slow, () => {
  expect(validateLevel(draft)).toEqual([]);
  expect([ref.joints.length, ref.members.length]).toEqual([28, 61]);
  expect(ref.members.filter(m => m.material === 'road')).toHaveLength(16);
  expect(ref.members.filter(m => m.material === 'steel')).toHaveLength(45);
  expect(ref.piers).toEqual(['P1', 'P2']);
  expect(costOf(l, ref)).toBe(22641);
  const a = analyseDesign(l, ref, { loadCase: 'envelope' });
  expect(a.stable).toBe(true);
  expect(Math.round(100 * a.critical!.utilisation)).toBe(75);
  const { result } = runDesign(l, ref);
  expect(result.outcome).toBe('win');
  expect(result.duration).toBeCloseTo(13.17, 2);
  expect(checkReference(l, ref)).toMatchObject({ passes: true, robust: true });
  expect(runDesign(l, ref, heavierVehicles(l, 1.5)).result).toMatchObject({ outcome: 'lose', failure: { material: 'road', mode: 'buckling' } });
});

it('AC-M18-40: the known designs are legal, robust, within the drafted budget and cost what they say', slow, () => {
  expect(known.designs.map(k => k.cost)).toEqual(expect.arrayContaining([21363, 22641]));
  for (const k of known.designs) {
    expect(validateLevel({ ...draft, reference: k.design }), k.name).toEqual([]);
    const d = designIn(l, k.design);
    expect(costOf(l, d), k.name).toBe(k.cost);
    expect(checkReference(l, d), k.name).toMatchObject({ passes: true, robust: true });
  }
});

it('AC-M18-40: the $40,237 no-pier truss crosses, is over budget and stays out of the known designs', slow, () => {
  const k = comparisons.noPier;
  expect(known.designs.some(e => e.cost === k.cost)).toBe(false);
  expect(validateLevel({ ...draft, reference: k.design })).toEqual([]);
  const d = designIn(l, k.design);
  expect(d.piers ?? []).toEqual([]);
  expect(costOf(l, d)).toBe(40237);
  expect(40237).toBeGreaterThan(l.budget);
  expect(checkReference({ ...l, budget: 50000 }, d)).toMatchObject({ passes: true, robust: true });
});

it('AC-M18-40: the $21,719 truss with no pier pulls the road apart under its own weight', () => {
  expect(validateLevel({ ...draft, reference: wrong.design })).toEqual([]);
  const d = designIn(l, wrong.design);
  expect(wrong.level).toBe(id);
  expect([d.joints.length, d.members.length, d.piers ?? []]).toEqual([30, 61, []]);
  expect(costOf(l, d)).toBe(21719);
  const a = analyseDesign(l, d, { loadCase: 'envelope' });
  expect(Math.round(100 * a.critical!.utilisation)).toBe(282);
  const { result, vehicles } = playOut(l, d);
  expect(result.outcome).toBe('lose');
  expect(result.duration).toBeCloseTo(0.33, 2);
  expect(result.failure).toMatchObject({ mode: 'tension', material: 'road', loadCase: 'self-weight', capacity: 120 });
  expect(result.failure!.force).toBeCloseTo(126.7, 1);
  const fix = fixFor({ level: l, design: d, result, vehicles, line: '', again: false, hints: true });
  expect(wrong.rule).toBe('deck-overload');
  expect(fix.rule).toBe(wrong.rule);
  expect(fix.steps.why.title).toBe('The road was doing too much');
});
