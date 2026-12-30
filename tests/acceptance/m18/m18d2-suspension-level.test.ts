// AC-M18-41. WORLD_LEVEL_JSON registers src/levels/world/suspension.json as level nine (the last); world/checks.ts gains
// WORLD_RESTRICTED_RUNS.suspension = ['no-cable'] and its lesson row. The channel itself is m18d2-channel.test.ts.
// No price or star is pinned (see docs/ideas/m18d2-criteria-check.md).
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
import draft from '../../fixtures/m18/suspension-draft.json';
import comparisons from '../../fixtures/m18/suspension-comparisons.json';
import wrong from '../../fixtures/levels-wrong/suspension.json';
import known from '../../fixtures/known-designs/suspension.json';

const l = loadLevel(draft);
const ref = designIn(l, draft.reference);
const slow = { timeout: 90000 };
const id = 'suspension';
const lesson = 'Hang the road from a cable';

it('AC-M18-41: world level nine, the last, has the drafted towers, channel, grid, load and reference', () => {
  expect((WORLD_LEVEL_JSON as { id: string }[]).map(r => r.id)).toEqual(NINE);
  const { hints: _h, why: _w, description: _d, tags: _t, budget: _b, stars: _s, engineerCost: _e, ...fixed } = draft;
  expect(shipped(id)).toMatchObject(fixed);
});

it('AC-M18-41: the note, two hints and the Akashi Kaikyo Bridge card', () => { // M29 revision
  const s = shipped(id);
  expect(s.description).toMatch(/ships.*cable.*towers/i);
  expect(s.hints!.text).toHaveLength(2);
  expect(s.hints!.text[0]).toMatch(/cable/i);
  expect(s.hints!.text[1]).toMatch(/steel truss/i);
  expect(s.why).toMatch(/main cable/i);
  expect(s.card).toMatchObject({
    // M29 revision: Discover has the Golden Gate now (AC-M29-01).
    name: 'Akashi Kaikyo Bridge', place: 'Kobe, Japan', year: 'opened 1998', span: 'main span 1,991 m',
    link: 'https://en.wikipedia.org/wiki/Akashi_Kaikyo_Bridge',
  });
  expect(s.card!.why).toMatch(/strait/i); // M29 revision
});

it('AC-M18-41: budget, stars and engineer’s cost follow from the stored best, and the reference passes in budget', slow, () => {
  expectCalibrated(shipped(id), 7, Math.min(...known.designs.map(k => k.cost)));
});

it('AC-M18-41: the steel version fits the budget and is at least 10% dearer than the best with cables', slow, () => {
  expect(runsFor(id)).toEqual(['no-cable']);
  expect(lessonsFor(id)).toEqual([{ lesson, kind: 'matters', with: 'level', without: 'no-cable', dearer: 'without' }]);
  const s = shipped(id);
  const [row] = lessonRows(9, s, known.designs.map(k => designIn(s, k.design)));
  expect(row).toMatchObject({ lesson, verdict: { verdict: 'passes' } });
  expect(row.without, 'a no-cable design within budget is known').not.toBeNull();
  expect(row.without!).toBeLessThanOrEqual(comparisons.steel.cost);
  expect(row.without! / row.with!).toBeGreaterThanOrEqual(1.1);
});

it('AC-M18-41: the reference is $24,518, 79%, a robust win in 13.18 s; 1.5× crosses and at 2× a road piece buckles', slow, () => {
  expect(validateLevel(draft)).toEqual([]);
  expect([ref.joints.length, ref.members.length]).toEqual([40, 87]);
  const count = (m: string) => ref.members.filter(x => x.material === m).length;
  expect([count('road'), count('steel'), count('cable')]).toEqual([16, 44, 27]);
  const at = new Map([...l.anchors, ...ref.joints].map(j => [j.id, `${j.x},${j.y}`]));
  const cables = ref.members.filter(m => m.material === 'cable').map(m => [at.get(m.a), at.get(m.b)].sort().join(' '));
  const main = ['5,8', '6,6.75', '8,5', '10,3.5', '12,2.25', '14,1.75', '16,1.5', '18,1.75', '20,2.25', '22,3.5', '24,5', '26,6.75', '27,8'];
  for (let i = 1; i < main.length; i++) expect(cables).toContain([main[i - 1], main[i]].sort().join(' '));
  expect(costOf(l, ref)).toBe(24518);
  const a = analyseDesign(l, ref, { loadCase: 'envelope' });
  expect(a.stable).toBe(true);
  expect(Math.round(100 * a.critical!.utilisation)).toBe(79);
  const { result } = runDesign(l, ref);
  expect(result.outcome).toBe('win');
  expect(result.duration).toBeCloseTo(13.18, 2);
  expect(checkReference(l, ref)).toMatchObject({ passes: true, robust: true });
  expect(runDesign(l, ref, heavierVehicles(l, 1.5)).result.outcome).toBe('win');
  expect(runDesign(l, ref, heavierVehicles(l, 2)).result).toMatchObject({ outcome: 'lose', failure: { material: 'road', mode: 'buckling' } });
});

it('AC-M18-41: the known designs are legal, robust, within the drafted budget and cost what they say', slow, () => {
  expect(known.designs.map(k => k.cost)).toEqual(expect.arrayContaining([24518, comparisons.steel.cost]));
  for (const k of known.designs) {
    expect(validateLevel({ ...draft, reference: k.design }), k.name).toEqual([]);
    const d = designIn(l, k.design);
    expect(costOf(l, d), k.name).toBe(k.cost);
    expect(checkReference(l, d), k.name).toMatchObject({ passes: true, robust: true });
  }
});

it('AC-M18-41: the steel version is the reference’s shape with no cable: 44 joints, 93 members', () => {
  const d = designIn(l, comparisons.steel.design);
  expect([d.joints.length, d.members.length]).toEqual([44, 93]);
  expect(d.members.filter(m => m.material === 'cable')).toEqual([]);
  expect(costOf(l, d)).toBe(comparisons.steel.cost);
});

it('AC-M18-41: a main cable and hangers with no truss folds and stalls ($11,168)', () => {
  expect(validateLevel({ ...draft, reference: wrong.design })).toEqual([]);
  const d = designIn(l, wrong.design);
  expect(wrong.level).toBe(id);
  expect([d.joints.length, d.members.length]).toEqual([26, 43]);
  expect(d.members.every(m => m.material !== 'steel')).toBe(true);
  expect(costOf(l, d)).toBe(11168);
  expect(analyseDesign(l, d, { loadCase: 'envelope' }).stable).toBe(false);
  const { result, vehicles } = playOut(l, d);
  expect(result).toMatchObject({ outcome: 'lose', reason: 'stalled' });
  expect(result.duration).toBeCloseTo(8.65, 2);
  const fix = fixFor({ level: l, design: d, result, vehicles, line: '', again: false, hints: true });
  expect(wrong.rule).toBe('mechanism');
  expect(fix.rule).toBe(wrong.rule);
  expect(fix.steps.why.title).toBe('Squares fold, triangles don\'t');
});
