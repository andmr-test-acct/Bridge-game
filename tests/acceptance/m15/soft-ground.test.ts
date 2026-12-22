// M19b1 revision, 2026-12-22: Soft ground's plain-English hints (AC-M19-10): no kN figure in the hints, and they say "lower supports".
// M15 acceptance: Soft ground's soil changes the answer (AC-M15-05) and its words teach spreading the load (AC-M15-06).
// docs/acceptance/M15-lessons.md, decision 4: 32 kN, soil pins A3 (0, -2) and A4 (8, -2); A1, A2 and the old reference's
// IDs stay. The old reference is in tests/fixtures/validation/fragile.json (Soft ground as it was).
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../../src/levels';
import type { LevelSpec } from '../../../src/core/level';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { diagnose } from '../../../src/learning/diagnosis';
import { anchorPullout } from '../../../src/learning/diagnosis/rules/anchor-pullout';
import { calibrate } from '../../../src/validation/calibrate';
import { checkReference } from '../../../src/validation/robustness';
import { bestKnown, lessonVerdict } from '../../../src/validation/lessons';
import { loadKnownDesigns } from '../../../tools/lib/known';
import { playOut } from '../../support/diagnosis';
import { byId } from '../../support/level-ids';
import { costOf, designOf, rawFixture, starterRaw } from '../../support/validation';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';

type Raw = Record<string, unknown> & { anchors: Record<string, unknown>[]; reference: { joints: Record<string, unknown>[]; members: Record<string, unknown>[] } };
const raw = () => starterRaw(2) as Raw;
const old = () => rawFixture('fragile') as Raw;
const level = () => byId(LEVELS, 'soft-ground') as LevelSpec;

describe('AC-M15-05: Soft ground’s soil changes the answer', () => {
  it('AC-M15-05: four soil anchors at 32 kN in the agreed places; terrain, road, build area and grid as before', () => {
    expect(raw().anchors).toEqual([
      { id: 'A1', x: 0, y: 0, type: 'soil', capacity: 32, support: 'pin' },
      { id: 'A2', x: 8, y: 0, type: 'soil', capacity: 32, support: 'roller' },
      { id: 'A3', x: 0, y: -2, type: 'soil', capacity: 32, support: 'pin' },
      { id: 'A4', x: 8, y: -2, type: 'soil', capacity: 32, support: 'pin' },
    ]);
    for (const k of ['terrain', 'road', 'buildArea', 'gridSpacing'] as const) expect(raw()[k], k).toEqual(old()[k]);
  });

  it('AC-M15-05: every joint and member of the old reference is in the new one, with the same ID and place', () => {
    const now = raw().reference;
    for (const j of old().reference.joints) expect(now.joints, `joint ${String(j.id)}`).toContainEqual(j);
    for (const m of old().reference.members) expect(now.members, `member ${String(m.id)}`).toContainEqual(m);
  });

  it('AC-M15-05: the old two-anchor wood truss fails: its worst case is A1 over 100%, and its test pulls A1 out', () => {
    const l = level();
    const d = designOf(l, old().reference);
    const env = analyseDesign(l, d, { loadCase: 'envelope' });
    expect(env.critical).toMatchObject({ kind: 'anchor', id: 'A1' });
    expect(env.critical!.utilisation, 'probed 114%').toBeGreaterThan(1);
    const r = createSimulation(l, d).runUntilDone(60);
    expect(r.failure).toMatchObject({ anchorId: 'A1', mode: 'anchor_pullout' });
  });

  it('AC-M15-05: the lesson check passes: the best on soil is at least 10% above the best on rock anchors', () => {
    const l = level();
    const known = loadKnownDesigns('soft-ground').map((k) => designOf(l, k.design));
    const soil = bestKnown(l, 'level', known);
    const rock = bestKnown(l, 'rock-anchors', known);
    expect([soil, rock], 'probed $2,245 and $1,821').not.toContain(null);
    expect(lessonVerdict('matters', rock, soil), `soil ${soil}, rock ${rock}`).toMatchObject({ verdict: 'passes' });
  });

  it('AC-M15-05: the reference passes with the margin and earns ★★★; the budget and stars are calibrated from the best cost', () => {
    const l = level();
    const ref = designOf(l, raw().reference);
    expect(checkReference(l, ref)).toMatchObject({ passes: true, robust: true });
    expect(costOf(l, ref)).toBeLessThanOrEqual(l.stars!.three);
    const cal = raw().calibration as { bestCost: number; fromKnown?: boolean };
    expect(cal.fromKnown, 'recalibrated from the known designs').toBe(true);
    expect({ budget: l.budget, stars: l.stars }).toEqual(calibrate(cal.bestCost, l.difficulty));
  });
});

describe('AC-M15-06: Soft ground’s words teach spreading the load', () => {
  const words = () => {
    const r = raw() as Raw & { description: string; hints: { text: string[]; why: string[] }; why: string };
    return { description: r.description, hints: r.hints.text, hintWhys: r.hints.why, why: r.why }; // M19b1 revision
  };

  it('AC-M15-06: the description, hint 1’s Why and why say 32 kN, and no words say 40 kN', () => { // M19b1 revision
    const w = words();
    expect(w.hints).toHaveLength(2);
    for (const [k, t] of [['description', w.description], ['hint 1’s Why', w.hintWhys[0]], ['why', w.why]] as const) expect(t, k).toContain('32 kN'); // M19b1 revision
    for (const t of [w.description, ...w.hints, ...w.hintWhys, w.why]) expect(t).not.toContain('40 kN'); // M19b1 revision
  });

  it('AC-M15-06: hint 2 mentions the lower supports and why the lower anchors, and why describes the struts from them', () => { // M19b1 revision
    const w = words();
    expect(w.hints[1]).toMatch(/lower supports/i); // M19b1 revision
    expect(w.why).toMatch(/lower anchors/i);
    expect(w.why).toMatch(/strut/i);
  });

  it('AC-M15-06: the wrong attempt (the two-anchor wood truss) gets the anchor-pullout card', () => {
    expect(wrongAttempt('soft-ground').design, 'the old reference').toEqual(rawFixture('fragile').reference);
    const l = level();
    const design = wrongDesign(l, wrongAttempt('soft-ground'));
    const played = playOut(l, design);
    expect(played.result.outcome).toBe('lose');
    expect(diagnose({ level: l, design, result: played.result, vehicles: played.vehicles }).rule).toBe('anchor-pullout');
  });

  it('AC-M15-06: the anchor-pullout card’s why talks about sharing the load', () => {
    const l = level();
    const design = designOf(l, old().reference);
    const played = playOut(l, design);
    const d = diagnose({ level: l, design, result: played.result, vehicles: played.vehicles });
    expect(d.rule).toBe(anchorPullout.id);
    expect(d.card.why).toBe('The ground let go of the anchor. Soft ground can only grip so hard, and each anchor carries its share of the bridge and the vehicle. More anchors share the load, and a lighter bridge leaves more grip for the vehicle.');
  });
});
