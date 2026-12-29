// AC-M18-35. WORLD_LEVEL_JSON registers src/levels/world/cable-stayed.json.
// Draft physics works before the build. Shipped data, lesson and calibration do not.
// See docs/ideas/m18d1-criteria-check.md for over-budget comparisons.
import { expect, it } from 'vitest';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { fixFor } from '../../../src/learning/fix';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { calibrate } from '../../../src/validation/calibrate';
import { lessonsFor, lessonRows } from '../../../src/validation/lessons';
import { runsFor } from '../../../src/validation/restricted';
import { checkReference, costOf, heavierVehicles, runDesign } from '../../../src/validation/robustness';
import { playOut } from '../../support/diagnosis';
import { hashRunOn } from '../../support/m18-determinism';
import { designIn } from './support/m18-stone';
import { FIRST_SIX, without, type DesignJson } from './support/m18c';
import draft from '../../fixtures/m18/cable-stayed-draft.json';
import wrong from '../../fixtures/levels-wrong/cable-stayed.json';
import { evaluateLevel } from '../../../src/scoring/objectives';
import comparisons from '../../fixtures/m18/cable-stayed-comparisons.json';
import known from '../../fixtures/known-designs/cable-stayed.json';

const l = loadLevel(draft);
const ref = designIn(l, draft.reference);
const slow = { timeout: 90000 };
const id = 'cable-stayed';
const lesson = 'Hang the road from the towers';
const shipped = () => {
  const raw = (WORLD_LEVEL_JSON as { id: string }[]).find(r => r.id === id);
  expect(raw, 'Cable-stayed is registered in the world pack').toBeDefined();
  return loadLevel(raw);
};

it('AC-M18-35: world level seven has the drafted terrain, towers, load and exact reference', () => {
  expect((WORLD_LEVEL_JSON as { id: string }[]).map(r => r.id).slice(0, 7)).toEqual([...FIRST_SIX, id]);
  // Prices are provisional until re-run with the tower rule, so the draft's money figures aren't compared.
  const { hints: _h, why: _w, description: _d, tags: _t, budget: _b, stars: _s, engineerCost: _e, ...fixed } = draft;
  expect(shipped()).toMatchObject(fixed);
});

it('AC-M18-35: the two hints teach the fan and steel strip, and the Millau card identifies the bridge', () => {
  const s = shipped();
  expect(s.description).toMatch(/two towers.*river.*cable/i);
  expect(s.hints!.text).toHaveLength(2);
  expect(s.hints!.text[0]).toMatch(/fan/i);
  expect(s.hints!.text[1]).toMatch(/steel/i);
  expect(s.why).toMatch(/cable/i);
  expect(s.card).toMatchObject({ name: 'Millau Viaduct', place: 'Tarn gorge, France', year: 'completed 2004', span: 'six main spans of 342 m' });
});

// Revised 2026-12-29 (the user agreed): pin the approved figures as well as checking the stored best.
it('AC-M18-35: budget, stars and engineer’s cost follow from the stored best, and the reference passes in budget', slow, () => {
  const s = shipped();
  const best = s.calibration!.bestCost;
  const d = designIn(s, s.calibration!.design);
  expect(costOf(s, d)).toBe(best);
  expect(checkReference(s, d)).toMatchObject({ passes: true, robust: true });
  expect(calibrate(best, 6)).toEqual({ budget: s.budget, stars: s.stars });
  expect(s.budget).toBe(25650);
  expect(s.stars).toEqual({ two: 22510, three: 19360 });
  expect(s.engineerCost).toBe(best);
  expect(s.engineerCost).toBeLessThan(s.stars!.three);
  const own = designIn(s, s.reference!);
  expect(costOf(s, own)).toBeLessThanOrEqual(s.budget);
  expect(checkReference(s, own)).toMatchObject({ passes: true, robust: true });
});

it('AC-M18-35: no cable-free design is known to fit the budget, so the lesson passes without a percentage', slow, () => {
  expect(runsFor(id)).toEqual(['no-cable']);
  expect(lessonsFor(id)).toEqual([{ lesson, kind: 'matters', with: 'level', without: 'no-cable', dearer: 'without' }]);
  const s = shipped();
  expect(s.calibration?.restricted?.['no-cable']?.bestCost ?? null).toBeNull();
  const [row] = lessonRows(7, s, known.designs.map(k => designIn(s, k.design)));
  expect(row).toMatchObject({ lesson, without: null, verdict: { verdict: 'passes', difference: null } });
  expect(row.with).toBeLessThanOrEqual(s.calibration!.bestCost);
});

it('AC-M18-35: two fans meet in the middle and short hangers suspend a continuous half-metre-deep strip', () => {
  expect(validateLevel(draft)).toEqual([]);
  expect(ref.joints).toHaveLength(30);
  expect(ref.members).toHaveLength(63);
  const at = new Map([...l.anchors, ...ref.joints].map(j => [j.id, [j.x, j.y]]));
  const edge = (a: number[], b: number[], material: string) => [material, ...[a, b].sort()];
  const pieces = ref.members.map(m => edge(at.get(m.a)!, at.get(m.b)!, m.material));
  for (let x = 2; x <= 32; x += 2) {
    expect(pieces).toContainEqual(edge([x-2, 0], [x, 0], 'road'));
    expect(pieces).toContainEqual(edge([x-2, x === 2 ? 0 : -0.5], [x, x === 32 ? 0 : -0.5], 'steel'));
    if (x === 32) continue;
    expect(pieces).toContainEqual(edge([x, 0], [x, -0.5], 'cable'));
    if (x <= 16) expect(pieces).toContainEqual(edge([9, 7], [x, 0], 'cable'));
    if (x >= 16) expect(pieces).toContainEqual(edge([23, 7], [x, 0], 'cable'));
  }
});

it('AC-M18-35: $19,239, the road by the right tower governs at 66%, robust win in 13.18 s', slow, () => {
  expect(costOf(l, ref)).toBe(19239);
  const a = analyseDesign(l, ref, { loadCase: 'envelope' });
  expect(a.stable).toBe(true);
  expect(a.critical!.id).toBe('M12');
  expect(Math.round(100*a.critical!.utilisation)).toBe(66);
  const { result } = runDesign(l, ref);
  expect(result.outcome).toBe('win');
  expect(result.duration).toBeCloseTo(13.18, 2);
  expect(checkReference(l, ref)).toMatchObject({ passes: true, robust: true });
});

it('AC-M18-33: removing scenery leaves the same rock pins, forces and simulation frames', slow, () => {
  const { towers: _t, ...plain } = draft;
  const open = loadLevel(plain);
  expect(l.anchors.slice(2)).toMatchObject([{ id: 'T1', type: 'rock', support: 'pin' }, { id: 'T2', type: 'rock', support: 'pin' }]);
  const envelope = (site: typeof l) => analyseDesign(site, ref, { loadCase: 'envelope' });
  expect(envelope(l)).toEqual(envelope(open));
  const run = hashRunOn(l, ref);
  expect(run.frames).toBeGreaterThan(0);
  expect(run).toEqual(hashRunOn(open, ref));
});

it('AC-M18-35: the heavy truck crosses at 1.5×, but at 2× a road piece buckles', slow, () => {
  const run = (n: number) => runDesign(l, ref, heavierVehicles(l, n)).result;
  expect(run(1.5).outcome).toBe('win');
  expect(run(2)).toMatchObject({ outcome: 'lose', failure: { material: 'road', mode: 'buckling' } });
});

it('AC-M18-35: the $13,820 fan without the strip crosses but fails the heavier trial', slow, () => {
  const bare = without(draft.reference as DesignJson, m => m.material === 'steel' || [m.a, m.b].some(a => a.startsWith('L')));
  expect(validateLevel({ ...draft, reference: bare })).toEqual([]);
  const d = designIn(l, bare);
  expect(costOf(l, d)).toBe(13820);
  expect(checkReference(l, d)).toMatchObject({ passes: true, robust: false });
  expect(runDesign(l, d, heavierVehicles(l)).result.failure).toMatchObject({ material: 'road', mode: 'buckling' });
});

// Revised 2026-12-29: comparisons only. Whether one fits the budget depends on the provisional prices.
for (const [kind, percent] of [['fan', 71], ['steel', 88]] as const) {
  it(`AC-M18-35: ${kind} comparison crosses, passes only within budget and stays out of known designs`, slow, () => {
    const k = comparisons[kind];
    expect(known.designs.some(entry => entry.cost === k.cost)).toBe(false);
    expect(validateLevel({ ...draft, reference: k.design })).toEqual([]);
    const d = designIn(l, k.design);
    const cost = costOf(l, d);
    if (kind === 'fan') expect(cost).toBe(25637);
    expect(d.members.some(m => m.material === 'cable')).toBe(kind === 'fan');
    const a = analyseDesign(l, d, { loadCase: 'envelope' });
    expect(a.stable).toBe(true);
    expect(Math.round(a.critical!.utilisation*100)).toBe(percent);
    const { result } = runDesign(l, d);
    expect(result.outcome).toBe('win');
    const score = evaluateLevel({ level: l, design: d, result, cost, hintsUsed: 0, assisted: false });
    const fits = cost <= l.budget;
    expect(score).toMatchObject({ passed: fits, overBudgetBy: fits ? null : cost - l.budget });
    if (!fits) expect(score.stars).toBe(0);
    expect(checkReference({ ...l, budget: 50000 }, d)).toMatchObject({ passes: true, robust: true });
  });
}

it('AC-M18-35: the $21,719 steel truss ignores both towers and pulls the road apart under its own weight', () => {
  expect(validateLevel({ ...draft, reference: wrong.design })).toEqual([]);
  const d = designIn(l, wrong.design);
  expect(wrong.level).toBe(id);
  expect(d.joints).toHaveLength(30);
  expect(Math.max(...d.joints.map(j => j.y))).toBe(3);
  expect(d.members).toHaveLength(61);
  expect(d.members.filter(m => m.material === 'steel')).toHaveLength(45);
  expect(d.members.filter(m => m.material === 'road')).toHaveLength(16);
  expect(d.members.some(m => [m.a, m.b].some(a => /^T/.test(a)))).toBe(false);
  expect(costOf(l, d)).toBe(21719);
  const a = analyseDesign(l, d, { loadCase: 'envelope' });
  expect(a.stable).toBe(true);
  expect(Math.round(a.critical!.utilisation*100)).toBe(282);
  const { result, vehicles } = playOut(l, d);
  expect(result.outcome).toBe('lose');
  expect(result.duration).toBeCloseTo(0.33, 2);
  expect(result.failure).toMatchObject({ mode: 'tension', material: 'road', loadCase: 'self-weight', capacity: 120 });
  expect(result.failure!.force).toBeCloseTo(126.7, 1);
  const fix = fixFor({ level: l, design: d, result, vehicles, line: '', again: false, hints: true });
  expect(wrong.rule).toBe('deck-overload');
  expect(fix.rule).toBe(wrong.rule);
  expect(fix.steps.why.title).toBe('The road was doing too much');
  expect(fix.steps.try.text).toBe('What could take some of the load off it?');
});
