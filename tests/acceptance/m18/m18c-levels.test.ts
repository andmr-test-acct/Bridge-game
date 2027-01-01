// M18c acceptance: the Covered truss, the Tied arch and the Steel arch (AC-M18-28, 29 and 30). Logic only (plus the two tools).
//
// Contract (docs/acceptance/M18-real-bridges.md, "M18c", as revised 2026-12-23):
//   src/levels/world/<id>.json is tests/fixtures/m18/<id>-draft.json (geometry, prices, reference, card drawing) with the words of
//   tests/fixtures/m18/wording-c.json, and its calibration. Wrong attempts and known designs are at their final paths already.
//   WORLD_LESSONS has one row, for the Tied arch (soil against rock), and WORLD_RESTRICTED_RUNS gives it 'rock-anchors'.
// The physics runs on the drafts, so those tests pass before the build: they guard the numbers. What must fail first is "shipped".
// The optimiser is NOT run here: it belongs to calibrate-check.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { diagnose } from '../../../src/learning/diagnosis';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { toolbarMaterials } from '../../../src/ui/toolbar';
import { calibrate } from '../../../src/validation/calibrate';
import { knownDesignCost, lessonsFor } from '../../../src/validation/lessons';
import { runsFor } from '../../../src/validation/restricted';
import { checkReference, heavierVehicles } from '../../../src/validation/robustness';
import { playOut } from '../../support/diagnosis';
import { worldPackScript } from '../../support/shared-tool';
import { costOf } from '../../support/validation';
import { designIn } from './support/m18-stone';
import { draftOf, FIRST_SIX, knownOf, NEW_IDS, shippedOf, without, wordingC, wrongOf, type DesignJson, type Json, type NewId } from './support/m18c';

/** Whole crossings: about 1 to 4 s each here, and GitHub's machines take about eight times as long. */
const CROSSING = { timeout: 120_000 };
type Cal = { bestCost: number; seed: number; steps: number; design: unknown; restricted?: Record<string, { bestCost: number | null; design: unknown }> };

/** The drafted level as the game would load it (its words, so that it's a whole level). */
const drafted = (id: NewId): LevelSpec => {
  const d = draftOf(id);
  const w = wordingC()[id];
  return loadLevel({ ...d, description: w.description, hints: w.hints, why: w.why, card: { ...w.card, picture: d.card.picture } }) as LevelSpec;
};
const onRock = (l: LevelSpec): LevelSpec => ({ ...l, anchors: l.anchors.map(({ capacity: _none, ...a }) => ({ ...a, type: 'rock' as const })) });
const percent = (l: LevelSpec, d: unknown) => {
  const env = analyseDesign(l, designIn(l, d), { loadCase: 'envelope' });
  return { stable: env.stable, id: env.critical?.id, percent: (env.critical?.utilisation ?? 0) * 100 };
};
const run = (l: LevelSpec, d: unknown) => createSimulation(l, designIn(l, d)).runUntilDone(70);
const stars = (l: LevelSpec, cost: number) => (cost > l.budget ? 0 : cost <= l.stars!.three ? 3 : cost <= l.stars!.two ? 2 : 1);
const count = (d: DesignJson, material: string) => d.members.filter((m) => m.material === material).length;
const pos = (l: LevelSpec, d: DesignJson) => new Map([...l.anchors, ...d.joints].map((p) => [p.id, p]));
/** The sloping pieces (neither level nor upright) that join two rows, by the panel they stand in. */
const uprightOrLevel = (l: LevelSpec, d: DesignJson) => {
  const at = pos(l, d);
  return (m: DesignJson['members'][number]) => at.get(m.a)!.x === at.get(m.b)!.x || at.get(m.a)!.y === at.get(m.b)!.y;
};

const FACTS: Record<NewId, {
  ac: string; name: string; difficulty: number; mood: string; vehicles: string[]; materials: string[]; span: number; area: number[]; grid: number; mirror: number;
  anchors: unknown[][]; best: number; budget: number; two: number; three: number;
  reference: { cost: number; joints: number; members: number; road: number; percent: number; time: number; heavier: 'win' | 'lose' };
  wrong: { cost: number; joints: number; members: number; road: number; rule: string; title: string };
  known: { cost: number; percent: number; stars: number }[];
}> = {
  'covered-truss': {
    ac: 'AC-M18-28', name: 'Covered truss', difficulty: 3, mood: 'meadow-morning', vehicles: ['truck'], materials: ['road', 'wood'], span: 16, area: [-1, 0, 17, 4], grid: 0.5, mirror: 8,
    anchors: [['A1', 0, 0, 'pin', 'rock', undefined], ['A2', 16, 0, 'roller', 'rock', undefined]],
    best: 7285, budget: 10650, two: 9150, three: 7640,
    reference: { cost: 8634, joints: 49, members: 114, road: 16, percent: 69, time: 7.33, heavier: 'win' },
    wrong: { cost: 5117, joints: 32, members: 65, road: 16, rule: 'generic', title: 'Every piece has a limit' },
    known: [{ cost: 7285, percent: 85, stars: 3 }, { cost: 8634, percent: 69, stars: 2 }],
  },
  'tied-arch': {
    ac: 'AC-M18-29', name: 'Tied arch', difficulty: 4, mood: 'farmland-afternoon', vehicles: ['truck'], materials: ['road', 'steel', 'wood'], span: 20, area: [-1, -5, 21, 5], grid: 0.25, mirror: 10,
    anchors: [['A1', 0, 0, 'pin', 'soil', 80], ['A2', 20, 0, 'roller', 'soil', 80], ['A3', 0, -3, 'pin', 'soil', 80], ['A4', 20, -3, 'pin', 'soil', 80]],
    best: 11966, budget: 17200, two: 14880, three: 12560,
    reference: { cost: 12786, joints: 18, members: 37, road: 10, percent: 87, time: 8.67, heavier: 'lose' },
    wrong: { cost: 13891, joints: 18, members: 49, road: 10, rule: 'anchor-pullout', title: 'Soft ground can only hold so much' },
    known: [{ cost: 11966, percent: 90, stars: 3 }, { cost: 12786, percent: 87, stars: 2 }],
  },
  'steel-arch': {
    ac: 'AC-M18-30', name: 'Steel arch', difficulty: 5, mood: 'canyon-sunset', vehicles: ['heavy-truck'], materials: ['road', 'steel'], span: 24, area: [-1, -7, 25, 2], grid: 0.25, mirror: 12,
    anchors: [['A1', 0, 0, 'pin', 'rock', undefined], ['A2', 24, 0, 'roller', 'rock', undefined], ['A3', 0, -5, 'pin', 'rock', undefined], ['A4', 24, -5, 'pin', 'rock', undefined]],
    best: 17772, budget: 25100, two: 21880, three: 18660,
    reference: { cost: 20027, joints: 33, members: 68, road: 12, percent: 72, time: 10.5, heavier: 'win' },
    wrong: { cost: 9303, joints: 22, members: 35, road: 12, rule: 'mechanism', title: "Squares fold, triangles don't" },
    known: [{ cost: 17772, percent: 82, stars: 3 }, { cost: 18488, percent: 72, stars: 3 }, { cost: 20027, percent: 72, stars: 2 }, { cost: 22696, percent: 76, stars: 1 }],
  },
};

for (const id of NEW_IDS) {
  const f = FACTS[id];
  describe(`${f.ac}: ${f.name}, the level file`, () => {
    it(`${f.ac}: the pack lists it in its place, and the game loads it`, () => {
      expect((WORLD_LEVEL_JSON as Json[]).map((l) => l.id).slice(0, FIRST_SIX.length)).toEqual([...FIRST_SIX]);
      const l = loadLevel(shippedOf(id)) as LevelSpec;
      expect([l.id, l.name, l.pack, l.difficulty, l.mood]).toEqual([id, f.name, 'world', f.difficulty, f.mood]);
    });

    it(`${f.ac}: the shipped level is the draft: the same ground, supports, build area, load, materials, prices, reference and drawing`, () => {
      const raw = shippedOf(id);
      const { card, ...draft } = draftOf(id);
      for (const [key, value] of Object.entries(draft)) expect(raw[key], key).toEqual(value);
      expect((raw.card as Json).picture).toBe(card.picture);
    });

    it(`${f.ac}: its description, hints, Whys, "Why this works" and card read exactly as in the wording file`, () => {
      const raw = shippedOf(id);
      const w = wordingC()[id];
      expect(raw.description).toBe(w.description);
      expect(raw.hints).toEqual(w.hints);
      expect(raw.why).toBe(w.why);
      expect(raw.card).toEqual({ ...w.card, picture: draftOf(id).card.picture });
    });

    it(`${f.ac}: its calibration is $${f.best.toLocaleString('en-US')} (seed 2, 300 steps), and the budget and stars follow from it`, () => {
      const l = loadLevel(shippedOf(id)) as LevelSpec;
      const cal = shippedOf(id).calibration as Cal | undefined;
      expect(cal, 'the level file keeps its calibration').toBeDefined();
      expect([cal!.bestCost, cal!.seed, cal!.steps]).toEqual([f.best, 2, 300]);
      expect(l.engineerCost).toBe(f.best);
      expect(costOf(l, designIn(l, cal!.design))).toBe(f.best);
      expect(calibrate(f.best, f.difficulty)).toEqual({ budget: l.budget, stars: l.stars });
    });
  });

  describe(`${f.ac}: ${f.name}, the draft and its designs`, () => {
    it(`${f.ac}: ground, supports, build area, load, materials, grid and prices`, () => {
      const l = drafted(id);
      expect(l.road).toEqual({ start: { x: 0, y: 0 }, end: { x: f.span, y: 0 } });
      expect(l.goal).toMatchObject({ x: f.span + 1 });
      expect(l.anchors.map((a) => [a.id, a.x, a.y, a.support ?? 'pin', a.type, a.capacity])).toEqual(f.anchors);
      expect([l.buildArea.minX, l.buildArea.minY, l.buildArea.maxX, l.buildArea.maxY]).toEqual(f.area);
      expect([l.gridSpacing, l.mirrorAxisX]).toEqual([f.grid, f.mirror]);
      expect(l.vehicles).toEqual(f.vehicles);
      expect([...l.materials].sort()).toEqual([...f.materials].sort());
      expect([...(toolbarMaterials as unknown as (l: unknown) => string[])(l)].sort(), 'the toolbar shows only its own').toEqual([...f.materials].sort());
      expect([l.budget, l.stars!.two, l.stars!.three]).toEqual([f.budget, f.two, f.three]);
      const [left, right] = l.terrain.banks.map((b) => b.polygon);
      expect(Math.max(...left.map((p) => p.x)), 'the left bank ends at x = 0').toBe(0);
      expect(Math.min(...right.map((p) => p.x)), 'the right bank starts at the far side').toBe(f.span);
      if (id === 'steel-arch') expect(Math.min(...left.map((p) => p.y)), 'a deep gorge').toBe(-12);
    });

    it(`${f.ac}: the reference: ${f.reference.members} members, $${f.reference.cost.toLocaleString('en-US')}, about ${f.reference.percent}%, symmetric; it crosses, passes the margin and earns ★★`, CROSSING, () => {
      const l = drafted(id);
      const json = draftOf(id).reference;
      const d = designIn(l, json);
      expect([json.joints.length, json.members.length, count(json, 'road')]).toEqual([f.reference.joints, f.reference.members, f.reference.road]);
      const key = (x: number, y: number) => `${x},${y}`;
      const places = new Set(json.joints.map((j) => key(j.x, j.y)));
      for (const j of json.joints) expect(places.has(key(f.span - j.x, j.y)), `${j.id} has a mirror image`).toBe(true);
      expect(costOf(l, d)).toBe(f.reference.cost);
      const s = percent(l, json);
      expect(s.stable).toBe(true);
      expect(Math.abs(s.percent - f.reference.percent)).toBeLessThanOrEqual(1);
      const sim = createSimulation(l, d).runUntilDone(70);
      expect(sim.outcome).toBe('win');
      expect(Math.abs(sim.duration - f.reference.time)).toBeLessThan(0.3);
      const r = checkReference(l, d);
      expect([r.passes, r.robust]).toEqual([true, true]);
      expect(stars(l, f.reference.cost)).toBe(2);
    });

    it(`${f.ac}: known designs: each costs what the file says, wins, passes the margin and earns its stars`, CROSSING, () => {
      const l = drafted(id);
      const known = knownOf(id).filter((k) => !/only on rock/.test(k.name));
      expect(known.map((k) => k.cost)).toEqual(f.known.map((k) => k.cost));
      for (const k of knownOf(id)) expect(Object.keys(k).sort()).toEqual(['by', 'cost', 'design', 'found', 'name']);
      known.forEach((k, i) => {
        const what = `$${k.cost}`;
        expect(k.design.members.every((m) => f.materials.includes(m.material)), what).toBe(true);
        expect(costOf(l, designIn(l, k.design)), what).toBe(k.cost);
        expect(Math.abs(percent(l, k.design).percent - f.known[i].percent), what).toBeLessThanOrEqual(1);
        expect(knownDesignCost(l, 'level', designIn(l, k.design)), `${what} passes the margin`).toBe(k.cost);
        expect(stars(l, k.cost), what).toBe(f.known[i].stars);
      });
    });

    it(`${f.ac}: the wrong attempt loses, with the card "${f.wrong.title}"`, CROSSING, () => {
      const l = drafted(id);
      const w = wrongOf(id);
      expect([w.level, w.rule]).toEqual([id, f.wrong.rule]);
      expect([w.design.joints.length, w.design.members.length, count(w.design, 'road')]).toEqual([f.wrong.joints, f.wrong.members, f.wrong.road]);
      const d = designIn(l, w.design);
      expect(costOf(l, d)).toBe(f.wrong.cost);
      const { result, vehicles } = playOut(l, d);
      expect([result.outcome, result.reason]).toEqual(['lose', 'vehicle_fell']);
      const card = diagnose({ level: l, design: d, result, vehicles });
      expect([card.rule, card.card.title]).toEqual([f.wrong.rule, f.wrong.title]);
    });
  });
}

describe('AC-M18-28 to 30: 1.5 times the load', () => {
  for (const id of NEW_IDS) {
    const f = FACTS[id];
    it(`${f.ac}: ${f.name}: the reference ${f.reference.heavier === 'win' ? 'still carries it' : 'loses: A1 pulls out, so the soft ground is the limit'}`, CROSSING, () => {
      const l = drafted(id);
      const vehicles = heavierVehicles(l, 1.5).map((vehicle) => ({ vehicle }));
      const r = createSimulation(l, designIn(l, draftOf(id).reference), { vehicles }).runUntilDone(70);
      expect(r.outcome).toBe(f.reference.heavier);
      if (f.reference.heavier === 'lose') expect(r.failure).toMatchObject({ anchorId: 'A1' });
    });
  }
});

describe('AC-M18-28: what the Covered truss teaches', () => {
  it('AC-M18-28: one row of wood isn’t tall enough: 1.5 m is at about 141% and its top is crushed; two rows carry the truck', CROSSING, () => {
    const l = drafted('covered-truss');
    const w = wrongOf('covered-truss').design;
    const s = percent(l, w);
    expect(s.stable).toBe(true);
    expect(Math.abs(s.percent - 141)).toBeLessThanOrEqual(1);
    expect(run(l, w).failure).toMatchObject({ material: 'wood', mode: 'compression' });
    const taller = { ...w, joints: w.joints.map((j) => (j.y > 0 ? { ...j, y: 1.7 } : j)) };
    expect(run(l, taller).outcome, 'as tall as 2 m pieces allow with 1 m panels').toBe('lose');
  });

  it('AC-M18-28: hint 2: without the sloping pieces, in both rows or only in the top one, the bridge folds', () => {
    const l = drafted('covered-truss');
    const d = draftOf('covered-truss').reference;
    const straight = uprightOrLevel(l, d);
    const at = pos(l, d);
    expect(percent(l, without(d, (m) => !straight(m))).stable).toBe(false);
    expect(percent(l, without(d, (m) => !straight(m) && Math.max(at.get(m.a)!.y, at.get(m.b)!.y) === 3)).stable).toBe(false);
  });
});

describe('AC-M18-29: what the Tied arch teaches', () => {
  it('AC-M18-29: the arch on the low ledges asks A4 for about 170%, and A3 pulls out first; the same bridge on rock wins', CROSSING, () => {
    const l = drafted('tied-arch');
    const w = wrongOf('tied-arch').design;
    const s = percent(l, w);
    expect(s.id).toBe('A4');
    expect(Math.abs(s.percent - 170), 'Why 1 says 170%').toBeLessThanOrEqual(0.5);
    expect(run(l, w).failure).toMatchObject({ anchorId: 'A3', mode: 'anchor_pullout' });
    const rock = onRock(l);
    expect(run(rock, w).outcome).toBe('win');
    expect(checkReference(rock, designIn(rock, w)).robust).toBe(true);
  });

  it('AC-M18-29: the road is the tie: it governs the reference; an arch that starts 1 m up pulls it apart; one sloping piece missing folds', CROSSING, () => {
    const l = drafted('tied-arch');
    const d = draftOf('tied-arch').reference;
    expect(d.members.find((m) => m.id === percent(l, d).id)!.material).toBe('road');
    const low = { ...d, joints: d.joints.map((j) => (j.y === 1.5 ? { ...j, y: 1 } : j.y === 2.5 ? { ...j, y: 2 } : j.y === 3 ? { ...j, y: 2.75 } : j)) };
    expect(run(l, low).failure).toMatchObject({ material: 'road', mode: 'tension' });
    const straight = uprightOrLevel(l, d);
    const at = pos(l, d);
    const brace = d.members.find((m) => !straight(m) && Math.min(at.get(m.a)!.y, at.get(m.b)!.y) === 0 && at.get(m.a)!.x === 8)!;
    expect(percent(l, without(d, (m) => m === brace)).stable).toBe(false);
  });

  it('AC-M18-29: soil against rock: the $9,974 arch on the low ledges passes only on rock, and soil is at least 10% dearer', CROSSING, () => {
    const l = drafted('tied-arch');
    const cheap = knownOf('tied-arch').find((k) => /only on rock/.test(k.name))!;
    expect(cheap.cost).toBe(9974);
    expect(knownDesignCost(l, 'rock-anchors', designIn(l, cheap.design))).toBe(9974);
    const r = run(l, cheap.design);
    expect([r.outcome, r.failure?.anchorId]).toEqual(['lose', 'A3']);
    expect(FACTS['tied-arch'].best / cheap.cost).toBeGreaterThan(1.1);
  });

  it('AC-M18-29: the lesson row and the restricted run are there, and the stored rock result is $9,974', () => {
    expect(runsFor('tied-arch')).toEqual(['rock-anchors']);
    expect(lessonsFor('tied-arch')).toEqual([{ lesson: 'On soft ground, tie the arch (soil against rock)', kind: 'matters', with: 'level', without: 'rock-anchors', dearer: 'with' }]);
    expect((shippedOf('tied-arch').calibration as Cal).restricted?.['rock-anchors']?.bestCost).toBe(9974);
  });
});

describe('AC-M18-30: what the Steel arch teaches', () => {
  it('AC-M18-30: one curve with posts folds, and so do two curves with no triangles, or with no posts', () => {
    const l = drafted('steel-arch');
    expect(percent(l, wrongOf('steel-arch').design).stable).toBe(false);
    const d = draftOf('steel-arch').reference;
    const at = pos(l, d);
    const lower = (id: string) => id.startsWith('L');
    const sloping = (m: DesignJson['members'][number]) => lower(m.a) !== lower(m.b) && at.get(m.a)!.x !== at.get(m.b)!.x && !['A3', 'A4'].some((a) => m.a === a || m.b === a);
    expect(d.members.filter(sloping).length, 'fixture check: ten sloping pieces between the curves').toBe(10);
    expect(percent(l, without(d, sloping)).stable).toBe(false);
    const posts = (m: DesignJson['members'][number]) => m.material === 'steel' && [m.a, m.b].some((i) => at.get(i)!.y === 0);
    expect(d.members.filter(posts).length, 'fixture check: eleven posts').toBe(11);
    expect(percent(l, without(d, posts)).stable).toBe(false);
  });
});

describe('AC-M18-28 to 30: the tools on the world pack, and the words’ rules', () => {
  const BANNED = /\b(chord|strut|truss|trusses|deck|stays|hanger|buckle|buckling|tension|compression|capacity|capacities|kN|anchor|moment)(s|es)?\b/gi;
  it('AC-M18-28: the hints are plain: no engineering word ("truss" once in a Why), a hint at most 240 characters, a Why at most 160', () => {
    for (const id of NEW_IDS) {
      const { text, why } = wordingC()[id].hints;
      expect([text.length, why.length], id).toEqual([2, 2]);
      for (const t of text) {
        expect(t.length, t).toBeLessThanOrEqual(240);
        expect(t.match(BANNED), t).toBeNull();
      }
      for (const t of why) expect(t.length, t).toBeLessThanOrEqual(160);
      const found = why.join(' ').match(BANNED) ?? [];
      expect(found.filter((w) => !/^truss/i.test(w)), id).toEqual([]);
      expect(found.length, id).toBeLessThanOrEqual(1);
    }
  });

  it('AC-M18-28: validate-levels --pack world passes every level, the three new ones among them', { timeout: 400_000 }, () => {
    // *Revised 2027-01-01 (test speed, the user agreed)*: the world-pack run is shared (tests/support/shared-tool.ts).
    const r = worldPackScript('validate-levels', 390_000);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const id of NEW_IDS) expect(r.stdout).toContain(`(${id})`);
    expect(r.stdout).toContain('9 levels: 9 passed, 0 failed'); // M18d2 revision
    expect(r.stdout).not.toMatch(/✗/);
  });

  it('AC-M18-29: lessons --pack world: the Tied arch’s row passes; the other two have no lesson to check', { timeout: 400_000 }, () => {
    // *Revised 2027-01-01 (test speed, the user agreed)*: the world-pack run is shared (tests/support/shared-tool.ts).
    const r = worldPackScript('lessons', 390_000);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toMatch(/^\s*2 Covered truss\s+no lesson to check\s*$/m);
    expect(r.stdout).toMatch(/^\s*4 Tied arch\s+On soft ground, tie the arch \(soil against rock\)\s+\$11,966\s+\$9,974\s+\+20%\s+passes\s*$/m);
    expect(r.stdout).toMatch(/^\s*6 Steel arch\s+no lesson to check\s*$/m);
    expect(r.stdout).toMatch(/^\s*7 Cable-stayed\s+Hang the road from the towers\s+\$[\d,]+\s+no design\s+–\s+passes\s*$/m); // M18d1 revision
    expect(r.stdout).toMatch(/^\s*8 Cantilever\s+Reach out from the piers\s+\$[\d,]+\s+no design\s+–\s+passes\s*$/m); // M18d2 revision
    expect(r.stdout).toMatch(/^\s*9 Suspension\s+Hang the road from a cable\s+\$[\d,]+\s+\$[\d,]+\s+\+\d+%\s+passes\s*$/m); // M18d2 revision
  });
});
