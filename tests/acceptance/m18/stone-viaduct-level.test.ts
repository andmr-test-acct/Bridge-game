// M18b3 copy of tests/acceptance/m18/stone-viaduct-level.test.ts: AC-M18-19 as revised for four pier slots (P1 8, P2 16, P3 6, P4 18) and hint 1 "Buy two piers…". Everything else is identical. Each changed line ends with `// M18b3 revision`.
// M18b1 acceptance: the Stone viaduct, the second pack's level 2 (AC-M18-19). Logic only (plus the two tools, run as commands).
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-19, revised 2026-12-19 for the 24 m level):
//   src/levels/world/stone-viaduct.json is the level (WORLD_LEVEL_JSON = [stone-arch, stone-viaduct]); the registry lists it second.
//   tests/fixtures/m18/stone-viaduct-draft.json is the probed draft the build may start from (its card's `why` is a placeholder: no
//   test reads it). src/levels/world/checks.ts gains RESTRICTED_RUNS['stone-viaduct'] = ['pier-without', 'one-pier'] and the two
//   LESSONS rows; the level's stored calibration carries both restricted results (bestCost null, design null, steps 300).
//   The wrong attempt waits at its final path, tests/fixtures/levels-wrong/stone-viaduct.json; the known designs wait in
//   tests/fixtures/m18/known-designs-stone-viaduct.json until the build moves them to tests/fixtures/known-designs/ (with the M15
//   test's M18 copy). Hint wording is "(check in play-test)": only hint 2's end is pinned (the user confirmed it, 2026-12-19).
// The optimiser's restricted runs (about 3.5 and 7 minutes with --steps 300) are NOT run here: they belong to calibrate-check.
import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import type { LevelSpec } from '../../../src/core/level';
import { MOOD_IDS } from '../../../src/core/mood-ids';
import { diagnose } from '../../../src/learning/diagnosis';
import { toolbarMaterials } from '../../../src/ui/toolbar';
import { knownDesignCost, lessonsFor } from '../../../src/validation/lessons';
import { runsFor } from '../../../src/validation/restricted';
import { checkReference } from '../../../src/validation/robustness';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { playOut } from '../../support/diagnosis';
import { loadFixture } from '../../support/game'; // M18b2 revision
import { worldPackScript } from '../../support/shared-tool';
import { costOf, designIn, worldPack } from './support/m18-stone';
import { shippedViaductRaw, stoneViaduct, viaductKnown, viaductKnownFixture, viaductReference, viaductWrong, viaductWrongFixture, KNOWN_FINAL, type Json } from './support/m18-viaduct';
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../support/repo';

type Cal = { bestCost: number; seed?: number; steps?: number; fromKnown?: boolean; design?: unknown; restricted?: Record<string, { bestCost: number | null; design: unknown; seed: number; steps: number }> };
type Spec = LevelSpec & { pack?: string; mood?: string; description?: string; hints?: { text: string[] }; why?: string };
const spec = () => stoneViaduct() as Spec;
const stars = (level: LevelSpec, cost: number) => (cost > level.budget ? 0 : cost <= level.stars!.three ? 3 : cost <= level.stars!.two ? 2 : 1);

describe('AC-M18-19: the level’s geometry', () => {
  it('AC-M18-19: the world pack lists the Stone arch, then (after the Covered truss) the Stone viaduct; id "stone-viaduct", name "Stone viaduct", pack "world", difficulty 4, mood "river-dusk" (Revised 2026-12-20: Heavy river\'s background)', () => {
    expect(worldPack().levels.map((l) => l.id).slice(0, 3)).toEqual(['stone-arch', 'covered-truss', 'stone-viaduct']); // M18c revision
    const l = spec();
    expect([l.id, l.name, l.pack]).toEqual(['stone-viaduct', 'Stone viaduct', 'world']);
    expect(l.difficulty, 'difficulty 4 (check in play-test), and never below the Stone arch’s 3').toBe(4);
    expect(MOOD_IDS as readonly string[]).toContain(l.mood);
    expect(l.mood, 'Revised 2026-12-20 (the user): the viaduct uses Heavy river’s mood').toBe('river-dusk');
  });

  it('AC-M18-19: banks with vertical faces at x = 0 and x = 24, road (0, 0) to (24, 0), goal x = 25; A1 (0, 0) pin, A2 (24, 0) roller, A3 (0, −1.5) pin, A4 (24, −1.5) pin', () => {
    const l = stoneViaduct();
    expect(l.road).toEqual({ start: { x: 0, y: 0 }, end: { x: 24, y: 0 } });
    expect(l.goal).toMatchObject({ x: 25 });
    expect(l.anchors.map((a) => [a.id, a.x, a.y, a.support ?? 'pin'])).toEqual([
      ['A1', 0, 0, 'pin'],
      ['A2', 24, 0, 'roller'],
      ['A3', 0, -1.5, 'pin'],
      ['A4', 24, -1.5, 'pin'],
    ]);
    expect(l.anchors.every((a) => a.type === 'rock')).toBe(true);
    const banks = (l.terrain as unknown as { banks: { polygon: { x: number; y: number }[] }[] }).banks;
    expect(banks.length).toBe(2);
    const [left, right] = banks.map((b) => b.polygon);
    expect(Math.max(...left.map((p) => p.x)), 'left bank’s face at x = 0').toBe(0);
    expect(Math.min(...right.map((p) => p.x)), 'right bank’s face at x = 24').toBe(24);
    expect(left.filter((p) => p.x === 0).length).toBeGreaterThanOrEqual(2);
    expect(right.filter((p) => p.x === 24).length).toBeGreaterThanOrEqual(2);
  });

  it('AC-M18-19: pier slots P1 (8, −1.5), P2 (16, −1.5), P3 (6, −1.5) and P4 (18, −1.5) each cost $1,700 in 0.6 m of water (loadLevel, M16’s rule); riverbed (0, −4.5), (2, −5), (22, −5), (24, −4.5)', () => { // M18b3 revision
    const l = stoneViaduct();
    expect((l.pierSlots ?? []).map((p) => [p.id, p.x, p.y, p.cost, p.water])).toEqual([ // M18b3 revision
      ['P1', 8, -1.5, 1700, 0.6],
      ['P2', 16, -1.5, 1700, 0.6],
      ['P3', 6, -1.5, 1700, 0.6], // M18b3 revision
      ['P4', 18, -1.5, 1700, 0.6], // M18b3 revision
    ]);
    expect((l as unknown as { riverbed: { points: { x: number; y: number }[] } }).riverbed.points.map((p) => [p.x, p.y])).toEqual([[0, -4.5], [2, -5], [22, -5], [24, -4.5]]);
  });

  it('AC-M18-19: build area x −1 to 25 and y −4 to 0 (no hump); mirror axis 12; a car; materials road and stone only; grid 0.25 (the snap opens on it)', () => {
    const l = stoneViaduct();
    expect(l.buildArea).toEqual({ minX: -1, minY: -4, maxX: 25, maxY: 0 });
    expect(l.mirrorAxisX).toBe(12);
    expect(l.vehicles).toEqual(['car']);
    expect([...l.materials].sort()).toEqual(['masonry', 'road']);
    expect(l.gridSpacing).toBe(0.25);
    expect((toolbarMaterials as unknown as (l: unknown) => string[])(l), 'the toolbar is Road then Stone').toEqual(['road', 'masonry']);
  });

  it('AC-M18-19: a point above the road is refused with "Outside the build area" (no hump here); one below it is accepted; wood is locked', () => {
    const editor = new Editor(stoneViaduct());
    const above = editor.validateMember({ x: 3, y: 0.5 }, { x: 4, y: 0.5 }, 'road');
    expect([above.ok, above.reason]).toEqual([false, 'Outside the build area']);
    expect(editor.validateMember({ x: 3, y: -0.5 }, { x: 4, y: -0.5 }, 'masonry').ok).toBe(true);
    expect(editor.validateMember({ x: 3, y: -0.5 }, { x: 4, y: -0.5 }, 'wood').reason).toBe('Wood is locked on this level');
  });

  it('AC-M18-19: the level note says to build below the road and that one arch can’t reach across while the river has room for piers (check in play-test: the words)', () => {
    const d = spec().description ?? '';
    expect(d).toMatch(/below the road/i);
    expect(d).toMatch(/one stone arch can't reach across/i);
    expect(d).toMatch(/piers/i);
  });
});

describe('AC-M18-19: the reference (three 8 m arches on both piers)', () => {
  it('AC-M18-19: both piers bought; 29 joints and 72 members (18 road, 54 stone); road joints at x = 1.25, 2.75, 4, 5.25, 6.75, 8, … 22.75; ring joints at x + 1.25 (−0.5) and x + 2.75 (−0.25) of each arch', () => {
    const level = stoneViaduct();
    const d = viaductReference(level);
    expect([...(d.piers ?? [])].sort()).toEqual(['P1', 'P2']);
    expect(d.joints.length).toBe(29);
    expect(d.members.length).toBe(72);
    expect(d.members.filter((m) => m.material === 'road').length).toBe(18);
    expect(d.members.filter((m) => m.material === 'masonry').length).toBe(54);
    const roadXs = d.joints.filter((j) => j.y === 0).map((j) => j.x).sort((a, b) => a - b);
    expect(roadXs).toEqual([1.25, 2.75, 4, 5.25, 6.75, 8, 9.25, 10.75, 12, 13.25, 14.75, 16, 17.25, 18.75, 20, 21.25, 22.75]);
    const ring = (x: number) => d.joints.filter((j) => Math.abs(j.x - x) < 1e-9 && j.y < 0).map((j) => j.y);
    for (const start of [0, 8, 16]) {
      expect(ring(start + 1.25), `arch from ${start}`).toEqual([-0.5]);
      expect(ring(start + 2.75), `arch from ${start}`).toEqual([-0.25]);
      expect(ring(start + 5.25)).toEqual([-0.25]);
      expect(ring(start + 6.75)).toEqual([-0.5]);
    }
  });

  it('AC-M18-19: the reference is symmetric about x = 12', () => {
    const level = stoneViaduct();
    const d = viaductReference(level);
    const pos = new Map<string, string>();
    for (const a of level.anchors) pos.set(a.id, `${a.x},${a.y}`);
    for (const p of level.pierSlots ?? []) pos.set(p.id, `${p.x},${p.y}`);
    for (const j of d.joints) pos.set(j.id, `${j.x},${j.y}`);
    const key = (flip: boolean) => d.members.map((m) => `${[m.a, m.b].map((id) => { const [x, y] = pos.get(id)!.split(',').map(Number); return `${flip ? 24 - x : x},${y}`; }).sort().join('|')}:${m.material}`).sort();
    expect(key(true)).toEqual(key(false));
  });

  it('AC-M18-19: it costs $10,650 (the piers’ $3,400 included), passes the margin check, and the car crosses in about 9.52 s', () => {
    const level = stoneViaduct();
    const d = viaductReference(level);
    expect(costOf(level, d)).toBe(10650);
    const r = checkReference(level, d);
    expect([r.passes, r.robust]).toEqual([true, true]);
    const sim = createSimulation(level, d).runUntilDone(70);
    expect(sim.outcome).toBe('win');
    expect(sim.duration, 'probed 9.52 s').toBeGreaterThan(9.3);
    expect(sim.duration).toBeLessThan(9.8);
  });

  it('AC-M18-19: static and simulation agree: stable; the most-used piece is stone M34 at about 68% (masonry tension, 13.65 kN); nothing breaks in the run', () => {
    const level = stoneViaduct();
    const d = viaductReference(level);
    const env = analyseDesign(level, d, { loadCase: 'envelope' });
    expect(env.stable).toBe(true);
    expect(env.critical!.id).toBe('M34');
    expect(env.critical!.utilisation).toBeGreaterThan(0.66);
    expect(env.critical!.utilisation).toBeLessThan(0.7);
    expect(d.members.find((m) => m.id === 'M34')!.material).toBe('masonry');
    const sim = createSimulation(level, d).runUntilDone(70);
    expect(sim.broken, 'no member or anchor failed').toEqual([]);
  });

  it('AC-M18-19: the reference earns ★★ (budget $13,200, ★★ $11,420, ★★★ $9,630)', () => {
    const level = stoneViaduct();
    expect([level.budget, level.stars!.two, level.stars!.three]).toEqual([13200, 11420, 9630]);
    expect(stars(level, costOf(level, viaductReference(level)))).toBe(2);
  });
});

describe('AC-M18-19: calibration and known designs', () => {
  it('AC-M18-19: the stored calibration is $9,177, seed 1, 300 steps, fromKnown, with a 29-joint, 60-member design (18 road, 42 stone) on both piers; ★★★', () => {
    const raw = shippedViaductRaw() as Json & { calibration?: Cal };
    const cal = raw.calibration!;
    expect(cal, 'the level file keeps its calibration').toBeDefined();
    expect([cal.bestCost, cal.seed, cal.steps, cal.fromKnown]).toEqual([9177, 1, 300, true]);
    const level = stoneViaduct();
    const d = designIn(level, cal.design);
    expect(costOf(level, d)).toBe(9177);
    expect([d.joints.length, d.members.length, d.members.filter((m) => m.material === 'road').length]).toEqual([29, 60, 18]);
    expect([...(d.piers ?? [])].sort()).toEqual(['P1', 'P2']);
    expect(stars(level, 9177)).toBe(3);
    expect(level.stars!.three - 9177, 'it is $453 under the three-star line').toBe(453);
  });

  it('AC-M18-19: the known design $9,177 is stored (M15’s format), wins on the level, and passes the margin; its middle arch is uneven (first ring joint (9.5, −0.25))', () => {
    const level = stoneViaduct();
    const known = viaductKnown(level);
    expect(known.map((k) => k.cost)).toContain(9177);
    for (const k of known) {
      expect(Object.keys(viaductKnownFixture().find((f) => f.cost === k.cost)!).sort()).toEqual(['by', 'cost', 'design', 'found', 'name']);
      expect(costOf(level, k.design), k.name).toBe(k.cost);
      expect(createSimulation(level, k.design).runUntilDone(70).outcome, k.name).toBe('win');
      expect(knownDesignCost(level, 'level', k.design), `${k.name} passes the margin`).toBe(k.cost);
    }
    const best = known.find((k) => k.cost === 9177)!.design;
    expect(best.joints.some((j) => j.x === 9.5 && j.y === -0.25), 'fixture check: the uneven middle arch').toBe(true);
  });

  it('AC-M18-19: the known designs sit at tests/fixtures/known-designs/stone-viaduct.json once the build moves them (this fails until then, as the Stone arch’s does)', () => {
    expect(fs.existsSync(path.join(REPO_ROOT, KNOWN_FINAL))).toBe(true);
  });
});

describe('AC-M18-19: hints and why', () => {
  it('AC-M18-19: two text hints and a why, none mentioning wood or steel; hint 1 says to buy two piers and build three short arches (M18b3)', () => {
    // Revised 2026-12-23 (the user: plain-English hints, AC-M18-55): the exact words are in the wording file. // M18b2 revision
    const l = spec();
    expect(l.hints?.text.length).toBe(2);
    for (const t of [...l.hints!.text, l.why ?? '']) {
      expect(t.length).toBeGreaterThan(20);
      expect(t).not.toMatch(/\b(wood|wooden|steel)\b/i);
    }
    const wording = loadFixture<{ levels: Record<string, { hints: { text: string[] } }> }>('m18/wording-b2.json'); // M18b2 revision
    expect(l.hints!.text, 'the approved words').toEqual(wording.levels['stone-viaduct'].hints.text); // M18b2 revision
    expect(l.hints!.text[0]).not.toMatch(/both piers/i); // M18b3 revision
    expect(l.hints!.text[0]).toMatch(/three short arches/i);
    expect(l.hints!.text[1], 'an 8 m arch braced only at its ends folds, so every gap is braced').toMatch(/every four-sided gap, cross two sloping stone pieces\.$/); // M18b2 revision
    expect((l.why ?? '').toLowerCase()).toMatch(/pier/);
    expect((l.why ?? '').toLowerCase()).toMatch(/\bcar\b/);
  });
});

describe('AC-M18-19: the wrong attempt (one long arch, no piers)', () => {
  it('AC-M18-19: the fixture is at its final path: one long arch, no piers; 45 joints and 114 members (24 road, 90 stone); $9,179; rule deck-overload', () => {
    const level = stoneViaduct();
    const d = viaductWrong(level);
    expect(viaductWrongFixture()).toMatchObject({ level: 'stone-viaduct', rule: 'deck-overload' });
    expect(d.piers ?? [], 'no piers').toEqual([]);
    expect([d.joints.length, d.members.length, d.members.filter((m) => m.material === 'road').length, d.members.filter((m) => m.material === 'masonry').length]).toEqual([45, 114, 24, 90]);
    expect(costOf(level, d)).toBe(9179);
  });

  it('AC-M18-19: it loses (the car falls after about 0.5 s); the first failure is the road M11 in compression at 145%; the card is deck-overload "The road was overloaded"', () => {
    const level = stoneViaduct();
    const d = viaductWrong(level);
    const { result, vehicles } = playOut(level, d);
    expect(result.outcome).toBe('lose');
    expect(result.reason).toBe('vehicle_fell');
    expect(result.duration).toBeLessThan(1);
    expect(result.failure).toMatchObject({ memberId: 'M11', material: 'road', mode: 'compression' });
    expect(result.failure!.utilisation, 'probed 145%').toBeGreaterThan(1.4);
    expect(result.failure!.utilisation).toBeLessThan(1.5);
    const card = diagnose({ level, design: d, result, vehicles });
    expect(card.rule).toBe('deck-overload');
    expect(card.card.title).toBe('The road was doing too much'); // M23 revision
  });

  it('AC-M18-19: static against simulation: the static worst case is stable but blames the pulled stone (M52 at about 444%), while the run’s first failure is the road (M11), the card still deck-overload', () => {
    const level = stoneViaduct();
    const env = analyseDesign(level, viaductWrong(level), { loadCase: 'envelope' });
    expect(env.critical!.id).toBe('M52');
    expect(env.critical!.utilisation).toBeGreaterThan(4.3);
    expect(env.critical!.utilisation).toBeLessThan(4.6);
  });
});

describe('AC-M18-19: the lesson check', () => {
  it('AC-M18-19: runsFor("stone-viaduct") is pier-without and one-pier; lessonsFor is the two rows exactly', () => {
    expect(runsFor('stone-viaduct')).toEqual(['pier-without', 'one-pier']);
    expect(lessonsFor('stone-viaduct')).toEqual([
      { lesson: 'Short arches need piers', kind: 'matters', with: 'level', without: 'pier-without', dearer: 'without' },
      { lesson: 'One pier is not enough', kind: 'matters', with: 'level', without: 'one-pier', dearer: 'without' },
    ]);
  });

  it('AC-M18-19: the stored restricted results for both runs found no design, and finished by step count (300 steps, seed 1), not by a time limit', () => {
    const cal = (shippedViaductRaw() as Json & { calibration: Cal }).calibration;
    for (const run of ['pier-without', 'one-pier']) {
      const r = cal.restricted?.[run];
      expect(r, `${run} is stored`).toBeDefined();
      expect([r!.bestCost, r!.design, r!.seed, r!.steps], run).toEqual([null, null, 1, 300]);
    }
  });
});

describe('AC-M18-19: the tools on the world pack', () => {
  it('AC-M18-19: validate-levels --pack world passes the Stone viaduct with no errors (reference, margin, calibration, budget, stars, hints, card)', { timeout: 400_000 }, () => {
    // *Revised 2027-01-01 (test speed, the user agreed)*: the world-pack run is shared (tests/support/shared-tool.ts).
    const r = worldPackScript('validate-levels', 390_000); // M18c revision: six levels take longer
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain('stone-viaduct');
    expect(r.stdout).toContain('9 levels: 9 passed, 0 failed'); // M18d2 revision
    expect(r.stdout).not.toMatch(/✗/);
  });

  it('AC-M18-19: lessons --pack world prints both rows, "Short arches need piers" and "One pier is not enough", with the verdict "passes" (no design on the dearer side)', { timeout: 400_000 }, () => {
    // *Revised 2027-01-01 (test speed, the user agreed)*: the world-pack run is shared (tests/support/shared-tool.ts).
    const r = worldPackScript('lessons', 390_000); // M18c revision: six levels take longer
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toMatch(/^\s*3 Stone viaduct\s+Short arches need piers\s+\$9,177\s+no design\s+–\s+passes\s*$/m);
    expect(r.stdout).toMatch(/^\s*3 Stone viaduct\s+One pier is not enough\s+\$9,177\s+no design\s+–\s+passes\s*$/m);
  });
});
