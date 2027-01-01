// M18b1 copy of tests/acceptance/m18/stone-arch-level.test.ts: `validate-levels --pack world` now summarises two levels ("2 levels: 2 passed, 0 failed"). Everything else is identical.
// M18a2 acceptance: the Stone arch, the second pack's level 1 (AC-M18-13). Logic only (plus the two tools, run as commands).
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a2) and AC-M18-13):
//   src/levels/world/stone-arch.json is the level (`WORLD_LEVEL_JSON = [stoneArch]`); the registry (src/levels/packs.ts) lists it
//   as the world pack's only level. tests/fixtures/m18/stone-arch-draft.json is the probed draft the build may start from.
//   Geometry (ledges at −2 m, build area to 0.75 m above the road, gridSpacing 0.25), the symmetric reference (13 joints, 28 members,
//   $3,111, ★★), the calibration ($4,050 / $3,470 / $2,890, the stored best $2,759 with seed 3, 300 steps, fromKnown), two hints and
//   a why text without wood or steel, no lesson check, and the eight known designs in tests/fixtures/known-designs/stone-arch.json.
//   Revised 2026-12-19 (the user: the Stone arch made easier after the play-test; AC-M18-13 and 14): every number below is the new one.
//   The Builder's opening grid is in stone-arch-grid.test.ts. `validate-levels --pack world` passes it; `lessons --pack
//   world` prints "1 Stone arch  no lesson to check". Hint and why wording is "(check in play-test)": only its intent is checked.
import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import type { LevelSpec } from '../../../src/core/level';
import { MATERIALS } from '../../../src/core/materials';
import { MOOD_IDS } from '../../../src/core/mood-ids';
import { toolbarMaterials } from '../../../src/ui/toolbar';
import { knownDesignCost, lessonsFor } from '../../../src/validation/lessons';
import { runsFor } from '../../../src/validation/restricted';
import { checkReference } from '../../../src/validation/robustness';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { costOf, designIn, knownDesigns, referenceDesign, referenceFromFixture, stoneArch, worldPack } from './support/m18-stone';
import { referenceFixture, shippedStoneArchRaw, type Json } from '../../support/m18-stone-data';
import { loadKnownDesigns } from '../../../tools/lib/known';
import { worldPackScript } from '../../support/shared-tool';
import { loadFixture } from '../../support/game'; // M18b2 revision

type Spec = LevelSpec & { pack?: string; mood?: string; description?: string; hints?: { text: string[] }; why?: string; calibration?: { bestCost: number; seed?: number; steps?: number; fromKnown?: boolean; design?: unknown } };
const spec = () => stoneArch() as Spec;
const stars = (level: LevelSpec, cost: number) => (cost > level.budget ? 0 : cost <= level.stars!.three ? 3 : cost <= level.stars!.two ? 2 : 1);
const pairs = (d: ReturnType<typeof referenceDesign>, level: LevelSpec) => {
  const pos = new Map<string, string>();
  for (const a of level.anchors) pos.set(a.id, `${a.x},${a.y}`);
  for (const j of d.joints) pos.set(j.id, `${j.x},${j.y}`);
  return d.members.map((m) => `${[pos.get(m.a), pos.get(m.b)].sort().join('|')}:${m.material}`).sort();
};

describe('AC-M18-13: the level’s geometry', () => {
  it('AC-M18-13: the world pack lists the Stone arch first: id "stone-arch", name "Stone arch", pack "world", a mood from the list', () => {
    expect(worldPack().levels[0].id).toBe('stone-arch');
    const l = spec();
    expect([l.id, l.name, l.pack]).toEqual(['stone-arch', 'Stone arch', 'world']);
    expect(MOOD_IDS as readonly string[]).toContain(l.mood);
    expect(l.difficulty, 'a difficulty (3, check in play-test)').toBeGreaterThanOrEqual(1);
  });

  it('AC-M18-13: rock banks with vertical faces at x = 0 and x = 12, road (0, 0) to (12, 0), goal x = 13; anchors A1 (0, 0) pin, A2 (12, 0) roller, A3 (0, −2) pin, A4 (12, −2) pin (Revised 2026-12-19: was −1.5)', () => {
    const l = stoneArch();
    expect(l.road).toEqual({ start: { x: 0, y: 0 }, end: { x: 12, y: 0 } });
    expect(l.goal).toMatchObject({ x: 13 });
    expect(l.anchors.map((a) => [a.id, a.x, a.y, a.support ?? 'pin'])).toEqual([
      ['A1', 0, 0, 'pin'],
      ['A2', 12, 0, 'roller'],
      ['A3', 0, -2, 'pin'],
      ['A4', 12, -2, 'pin'],
    ]);
    expect(l.anchors.every((a) => a.type === 'rock')).toBe(true);
    const banks = (l.terrain as unknown as { banks: { polygon: { x: number; y: number }[] }[] }).banks;
    expect(banks.length).toBe(2);
    const [left, right] = banks.map((b) => b.polygon);
    expect(Math.max(...left.map((p) => p.x)), 'left bank’s face at x = 0').toBe(0);
    expect(Math.min(...right.map((p) => p.x)), 'right bank’s face at x = 12').toBe(12);
    expect(left.filter((p) => p.x === 0).length, 'a vertical face (two corners at x = 0)').toBeGreaterThanOrEqual(2);
    expect(right.filter((p) => p.x === 12).length).toBeGreaterThanOrEqual(2);
  });

  it('AC-M18-13: build area x −1 to 13 and y −4 to 0.75 (the road may rise a little: Revised 2026-12-19); mirror axis 6; a car; materials road and stone', () => {
    const l = stoneArch();
    expect(l.buildArea).toEqual({ minX: -1, minY: -4, maxX: 13, maxY: 0.75 });
    expect(l.mirrorAxisX).toBe(6);
    expect(l.vehicles).toEqual(['car']);
    expect([...l.materials].sort()).toEqual(['masonry', 'road']);
    expect(l.gridSpacing, 'Revised 2026-12-19: the level’s grid is 0.25 m (the snap opens on it, AC-M18-14)').toBe(0.25);
  });

  // Revised 2026-12-19 (the user: a slight hump is allowed): the refusal starts more than 0.75 m above the road (was: any height above it).
  it('AC-M18-13: a point more than 0.75 m above the road is refused with "Outside the build area"; one at 0.5 m or 0.75 m above it, and one below it, are accepted (so the refusal is about the area)', () => {
    const editor = new Editor(stoneArch());
    const above = editor.validateMember({ x: 3, y: 1 }, { x: 4, y: 1 }, 'road');
    expect(above.ok).toBe(false);
    expect(above.reason).toBe('Outside the build area');
    expect(editor.validateMember({ x: 3, y: 0.5 }, { x: 4, y: 0.5 }, 'road').ok, 'a hump of 0.5 m is allowed').toBe(true);
    expect(editor.validateMember({ x: 3, y: 0.75 }, { x: 4, y: 0.75 }, 'road').ok, 'the top of the build area is inside it').toBe(true);
    expect(editor.validateMember({ x: 3, y: -0.5 }, { x: 4, y: -0.5 }, 'masonry').ok).toBe(true);
    expect(editor.validateMember({ x: 3, y: -0.5 }, { x: 4, y: -0.5 }, 'wood').reason, 'wood is not on this level').toBe('Wood is locked on this level');
  });

  // Revised 2026-12-19: the note now says "Build mostly below the road, as on a stone bridge; the road may rise a little in the middle."
  it('AC-M18-13: the level note says to build mostly below the road and that the road may rise a little (check in play-test: the words, not the wording)', () => {
    expect(spec().description ?? '').toMatch(/below the road/i);
    expect(spec().description ?? '').toMatch(/may rise/i);
  });

  it('AC-M18-13: the toolbar for this level is Road then Stone (toolbarMaterials)', () => {
    const level = stoneArch();
    const fn = toolbarMaterials as unknown as (...a: unknown[]) => string[];
    expect(fn(level)).toEqual(['road', 'masonry']);
  });
});

describe('AC-M18-13: the reference (a symmetric stone arch)', () => {
  it('AC-M18-13: 13 joints and 28 members (8 road, 20 stone): road joints at x = 1.5 to 10.5 (y = 0), ring joints (1.5, −1), (3, −0.5), (4.5, −0.5), [crown at the road joint (6, 0)], (7.5, −0.5), (9, −0.5), (10.5, −1) (Revised 2026-12-19)', () => {
    const level = stoneArch();
    const d = referenceDesign(level);
    expect(d.joints.length).toBe(13);
    expect(d.members.length).toBe(28);
    expect(d.members.filter((m) => m.material === 'road').length).toBe(8);
    expect(d.members.filter((m) => m.material === 'masonry').length).toBe(20);
    const at = (x: number) => d.joints.filter((j) => Math.abs(j.x - x) < 1e-9).map((j) => j.y).sort((a, b) => b - a);
    expect(at(1.5)).toEqual([0, -1]);
    expect(at(3)).toEqual([0, -0.5]);
    expect(at(4.5)).toEqual([0, -0.5]);
    expect(at(6), 'the crown of the arch is the road joint at (6, 0)').toEqual([0]);
    expect(at(7.5)).toEqual([0, -0.5]);
    expect(at(9)).toEqual([0, -0.5]);
    expect(at(10.5)).toEqual([0, -1]);
  });

  it('AC-M18-13: it is the criterion’s design: the same members between the same points as tests/fixtures/m18/stone-arch-reference.json, and symmetric about x = 6', () => {
    const level = stoneArch();
    const d = referenceDesign(level);
    expect(pairs(d, level)).toEqual(pairs(referenceFromFixture(level), level));
    const mirror = (p: string) => p.split('|').map((pt) => { const [x, y] = pt.split(':')[0].split(',').map(Number); return `${12 - x},${y}`; }).sort().join('|');
    const withMat = pairs(d, level).map((s) => ({ ends: s.split(':')[0], mat: s.split(':')[1] }));
    const set = new Set(pairs(d, level));
    for (const m of withMat) expect(set.has(`${mirror(m.ends)}:${m.mat}`), `${m.ends} (${m.mat}) has its mirror image`).toBe(true);
    expect(JSON.stringify(level.reference)).toContain('"M28"');
    expect(referenceFixture()).toBeDefined();
  });

  it('AC-M18-13: it costs $3,111 and passes with the margin check; the road governs the static envelope (48%) and the most-pulled stone (posts M19, M20) carries about 8.7 kN (44%)', () => {
    const level = stoneArch();
    const d = referenceDesign(level);
    expect(costOf(level, d)).toBe(3111);
    const r = checkReference(level, d);
    expect([r.passes, r.robust]).toEqual([true, true]);
    const sim = createSimulation(level, d);
    expect(sim.runUntilDone(70).outcome).toBe('win');
    const env = analyseDesign(level, d, { loadCase: 'envelope' });
    expect(env.stable).toBe(true);
    const roadId = d.members.find((m) => m.id === env.critical?.id)?.material;
    expect(roadId, 'the road governs (M5, the piece beside the crown)').toBe('road');
    expect(env.critical!.utilisation).toBeGreaterThan(0.46);
    expect(env.critical!.utilisation).toBeLessThan(0.5);
    const pulls = d.members.filter((m) => m.material === 'masonry').map((m) => env.members[m.id]).filter((m) => m.state === 'tension');
    expect(pulls.length, 'a few stone pieces pull at some car position: at least some do').toBeGreaterThan(0);
    expect(Math.max(...pulls.map((m) => m.force)), 'the most-pulled pieces carry about 8.76 kN of 20 (44%)').toBeGreaterThan(8.4);
    expect(Math.max(...pulls.map((m) => m.force))).toBeLessThan(9.1);
  });

  it('AC-M18-13: with the truck it loses (so the level is for a car): a truck version of the level fails the reference', () => {
    const level = { ...stoneArch(), vehicles: ['truck'] } as LevelSpec;
    const r = createSimulation(level, referenceDesign(stoneArch())).runUntilDone(70);
    expect(r.outcome).toBe('lose');
  });
});

describe('AC-M18-13: calibration, stars and hints', () => {
  it('AC-M18-13: budget $4,050, ★★ at $3,470 and ★★★ at $2,890; the reference earns ★★ (the three-star bridge is cheaper than the hint’s)', () => {
    const level = stoneArch();
    expect([level.budget, level.stars!.two, level.stars!.three]).toEqual([4050, 3470, 2890]);
    expect(stars(level, costOf(level, referenceDesign(level)))).toBe(2);
    expect(costOf(level, referenceDesign(level)) - level.stars!.three, '$221 over the three-star line').toBe(221);
  });

  it('AC-M18-13: the stored calibration is { bestCost 2759, seed 3, steps 300, fromKnown true } with its design, which costs $2,759 and is one of the known designs', () => {
    const raw = shippedStoneArchRaw() as Json & { calibration?: Spec['calibration'] };
    const cal = raw.calibration!;
    expect(cal, 'the level file keeps its calibration (the build strips it from shipped bundles only)').toBeDefined();
    expect([cal.bestCost, cal.seed, cal.steps, cal.fromKnown]).toEqual([2759, 3, 300, true]);
    const level = stoneArch();
    const d = designIn(level, cal.design);
    expect(costOf(level, d)).toBe(2759);
    expect(knownDesigns(level).map((k) => k.cost)).toContain(2759);
    expect(stars(level, 2759)).toBe(3);
  });

  it('AC-M18-13: two text hints and a why text, in everyday words about stone and an arch, none mentioning wood or steel', () => {
    const l = spec();
    expect(l.hints?.text.length).toBe(2);
    for (const t of [...l.hints!.text, l.why ?? '']) {
      expect(t.length).toBeGreaterThan(20);
      expect(t, 'no wood or steel on a stone level').not.toMatch(/\b(wood|wooden|steel)\b/i);
    }
    expect(l.hints!.text.join(' ').toLowerCase()).toContain('arch');
    expect(l.hints!.text.join(' ').toLowerCase()).toContain('stone');
    expect((l.why ?? '').toLowerCase()).toMatch(/car/);
    expect((l.why ?? '').toLowerCase()).toMatch(/truck/);
  });

  // Revised 2026-12-19 (the user: hint 2 says where the first joint goes; hint 1 says the road may rise).
  // Revised 2026-12-23 (the user: the world levels' hints are in plain English, AC-M18-55). // M18b2 revision
  it('AC-M18-13: hints 1 and 2 read exactly as the criterion says', () => {
    const wording = loadFixture<{ levels: Record<string, { hints: { text: string[] } }> }>('m18/wording-b2.json'); // M18b2 revision
    expect(spec().hints?.text).toEqual(wording.levels['stone-arch'].hints.text); // M18b2 revision
  });

  it('AC-M18-13: lesson check: none: lessonsFor and runsFor of "stone-arch" are empty', () => {
    expect(lessonsFor('stone-arch')).toEqual([]);
    expect(runsFor('stone-arch')).toEqual([]);
  });
});

describe('AC-M18-13: known designs', () => {
  // Revised 2026-12-19 (the user: the level changed): eight known designs (the $3,849 one is dropped: a stone piece breaks during its run, which AC-M18-10 forbids).
  const COSTS = [2759, 2783, 3013, 3308, 3447, 3482, 4345, 4888];
  it('AC-M18-13: eight known designs, all Road and Stone with their stored costs, winning on the level; the first six pass the margin (the last two only fail on the budget); stars 3, 3, 2, 2, 2, 1, 0, 0', () => {
    const level = stoneArch();
    const known = knownDesigns(level);
    expect(known.map((k) => k.cost)).toEqual(COSTS);
    for (const k of known) {
      expect(new Set(k.design.members.map((m) => m.material)), k.name).toEqual(new Set(['road', 'masonry']));
      expect(costOf(level, k.design), `${k.name}: stored cost`).toBe(k.cost);
      expect(createSimulation(level, k.design).runUntilDone(70).outcome, k.name).toBe('win');
      expect(Math.min(...k.design.joints.map((j) => j.y)), `${k.name}: springing at −2, no deeper than the ledges`).toBeGreaterThanOrEqual(-2);
      expect(Math.max(...k.design.joints.map((j) => j.y)), `${k.name}: no higher than the build area`).toBeLessThanOrEqual(0.75);
    }
    for (const k of known.slice(0, 6)) expect(knownDesignCost(level, 'level', k.design), `${k.name} passes the margin`).toBe(k.cost);
    expect(known.map((k) => stars(level, k.cost))).toEqual([3, 3, 2, 2, 2, 1, 0, 0]);
  });

  it('AC-M18-13: the two humps really rise above the road (fixture check: the hump is part of the scenario), and the others stay below it', () => {
    const known = knownDesigns(stoneArch());
    const top = (c: number) => Math.max(...known.find((k) => k.cost === c)!.design.joints.map((j) => j.y));
    expect(top(3308)).toBe(0.5);
    expect(top(3482)).toBe(0.75);
    for (const c of [2759, 2783, 3013, 3447, 4345, 4888]) expect(top(c), `$${c}`).toBeLessThanOrEqual(0);
  });

  it('AC-M18-13: the known designs are stored at tests/fixtures/known-designs/stone-arch.json in M15’s format, found by the tools (the build moves them there from tests/fixtures/m18/ with the M15 test’s revised copy)', () => {
    const stored = loadKnownDesigns('stone-arch');
    expect(stored.length, 'eight known designs at the criterion’s path').toBe(8);
    expect(stored.map((k) => k.cost)).toEqual(COSTS);
    for (const k of stored) expect(Object.keys(k).sort()).toEqual(['by', 'cost', 'design', 'found', 'name']);
  });

  it('AC-M18-13: the cheapest known design is the optimiser’s $2,759 (the reference is $3,111, not the cheapest)', () => {
    const level = stoneArch();
    expect(Math.min(...knownDesigns(level).map((k) => k.cost))).toBe(2759);
    expect(costOf(level, referenceDesign(level))).toBeGreaterThan(2759);
  });
});

describe('AC-M18-13: the tools on the world pack', () => {
  it('AC-M18-13: validate-levels --pack world passes the Stone arch with no errors (reference, margin, calibration, budget, stars, hints)', { timeout: 400_000 }, () => {
    // *Revised 2027-01-01 (test speed, the user agreed)*: the world-pack run is shared (tests/support/shared-tool.ts).
    const r = worldPackScript('validate-levels', 390_000); // M18c revision: six levels take longer
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain('stone-arch');
    expect(r.stdout).toContain('9 levels: 9 passed, 0 failed'); // M18d2 revision
    expect(r.stdout).toMatch(/margin/);
    expect(r.stdout).not.toMatch(/✗/);
  });

  // M18b2 revision: the Railway truss has no lesson check either, so there are two such rows.
  it('AC-M18-13: lessons --pack world prints one row "1 Stone arch  no lesson to check", the figures columns empty, and exits 0', { timeout: 400_000 }, () => {
    // *Revised 2027-01-01 (test speed, the user agreed)*: the world-pack run is shared (tests/support/shared-tool.ts).
    const r = worldPackScript('lessons', 390_000); // M18c revision: six levels take longer
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout.match(/no lesson to check/g)?.length).toBe(4); // M18c revision
    expect(r.stdout).toMatch(/^\s*1 Stone arch\s+no lesson to check\s*$/m);
    expect(r.stdout, 'no dollar figures in the row').not.toMatch(/Stone arch.*\$/);
    expect(MATERIALS.masonry.name).toBe('Stone');
  });
});

