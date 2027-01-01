// M18b2 acceptance: the Railway truss, the second pack's level 3 for now (AC-M18-25). Logic only (plus the two tools, run as commands).
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-25):
//   src/levels/world/railway-truss.json is the level: tests/fixtures/m18/railway-truss-draft.json (geometry, reference, card
//   drawing) with the words of tests/fixtures/m18/wording-b2.json (AC-M18-55), then calibrated. The registry lists it third.
//   The wrong attempt is tests/fixtures/levels-wrong/railway-truss.json and the known designs are
//   tests/fixtures/known-designs/railway-truss.json, both at their final paths already.
//   No lesson row and no restricted run: `lessons --pack world` prints "no lesson to check" for it.
// The optimiser is NOT run here: it belongs to calibrate-check.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { MOOD_IDS } from '../../../src/core/mood-ids';
import { diagnose } from '../../../src/learning/diagnosis';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { toolbarMaterials } from '../../../src/ui/toolbar';
import { knownDesignCost, lessonsFor } from '../../../src/validation/lessons';
import { runsFor } from '../../../src/validation/restricted';
import { checkReference } from '../../../src/validation/robustness';
import { playOut } from '../../support/diagnosis';
import { worldPackScript } from '../../support/shared-tool';
import { costOf } from '../../support/validation';
import { designIn, worldPack } from './support/m18-stone';
import { railwayTruss, referenceJson, shippedRaw, TRAIN, trussDraft, trussKnownFixture, trussReference, trussWrong, trussWrongFixture, twoMetreBox, type DesignJson, type Json } from './support/m18b2';

type Spec = LevelSpec & { pack?: string; mood?: string; tags?: string[]; description?: string };
type Cal = { bestCost: number; seed: number; steps: number; design: unknown; restricted?: Record<string, unknown> };
const spec = () => railwayTruss() as Spec;
const stars = (level: LevelSpec, cost: number) => (cost > level.budget ? 0 : cost <= level.stars!.three ? 3 : cost <= level.stars!.two ? 2 : 1);
const run = (level: LevelSpec, json: unknown) => createSimulation(level, designIn(level, json)).runUntilDone(70);
const staticMax = (level: LevelSpec, json: unknown) => analyseDesign(level, designIn(level, json), { loadCase: 'envelope' });
/** The level with another load on it (the criterion's "with the locomotive alone"). */
const locomotiveOnly = () => ({ ...railwayTruss(), vehicles: ['locomotive'] }) as unknown as LevelSpec;

describe('AC-M18-25: the level', () => {
  it('AC-M18-25: the world pack lists the Railway truss fifth, after the Tied arch; id, name, pack, difficulty 4, mood and tags', () => {
    expect(worldPack().levels.map((l) => l.id).slice(0, 5)).toEqual(['stone-arch', 'covered-truss', 'stone-viaduct', 'tied-arch', 'railway-truss']); // M18c revision
    const l = spec();
    expect([l.id, l.name, l.pack, l.difficulty]).toEqual(['railway-truss', 'Railway truss', 'world', 4]);
    expect(MOOD_IDS as readonly string[]).toContain(l.mood);
    expect(l.mood).toBe('alpine-afternoon'); // Revised 2026-12-23 (the user: a different background)
    expect(l.tags).toEqual(['rock', 'truss', 'steel']);
  });

  it('AC-M18-25: rock banks at x = 0 and 24, track (0, 0) to (24, 0), goal 25, A1 pin and A2 roller, build area x -1 to 25 and y -4 to 5, grid 1, mirror 12', () => {
    const l = spec();
    expect(l.road).toEqual({ start: { x: 0, y: 0 }, end: { x: 24, y: 0 } });
    expect(l.goal).toMatchObject({ x: 25 });
    expect(l.anchors.map((a) => [a.id, a.x, a.y, a.support ?? 'pin', a.type])).toEqual([['A1', 0, 0, 'pin', 'rock'], ['A2', 24, 0, 'roller', 'rock']]);
    expect(l.buildArea).toEqual({ minX: -1, minY: -4, maxX: 25, maxY: 5 });
    expect([l.gridSpacing, l.mirrorAxisX]).toEqual([1, 12]);
    const banks = (l.terrain as unknown as { banks: { polygon: { x: number; y: number }[] }[] }).banks;
    const [left, right] = banks.map((b) => b.polygon);
    expect(Math.max(...left.map((p) => p.x))).toBe(0);
    expect(Math.min(...right.map((p) => p.x))).toBe(24);
    expect(left.filter((p) => p.x === 0).length).toBeGreaterThanOrEqual(2);
    expect(right.filter((p) => p.x === 24).length).toBeGreaterThanOrEqual(2);
  });

  it('AC-M18-25: the train; Road and Steel only', () => {
    const l = spec();
    expect(l.vehicles).toEqual(TRAIN);
    expect([...l.materials].sort()).toEqual(['road', 'steel']);
    expect((toolbarMaterials as unknown as (l: unknown) => string[])(l)).toEqual(['road', 'steel']);
  });

  it('AC-M18-25: the shipped level is the draft with its words: the same ground, supports, build area, load, materials, reference, price limits and card drawing', () => {
    const raw = shippedRaw('railway-truss');
    const draft = trussDraft();
    for (const key of ['schemaVersion', 'gridSpacing', 'terrain', 'anchors', 'buildArea', 'mirrorAxisX', 'road', 'goal', 'materials', 'vehicles', 'budget', 'stars', 'reference']) {
      expect(raw[key], key).toEqual(draft[key]);
    }
    expect((raw.card as Json).picture).toBe((draft.card as Json).picture);
    expect(raw.description as string).toContain('Carry the whole train: a locomotive and two wagons.');
  });
});

describe('AC-M18-25: the reference (a truss above and below the track)', () => {
  it('AC-M18-25: 33 joints and 78 members (12 road, 66 steel): road every 2 m, a chord 2.5 m above and one 2.5 m below from x = 2 to 22', () => {
    const d = referenceJson();
    expect([d.joints.length, d.members.length]).toEqual([33, 78]);
    expect(['road', 'steel'].map((m) => d.members.filter((x) => x.material === m).length)).toEqual([12, 66]);
    const xs = (y: number) => d.joints.filter((j) => j.y === y).map((j) => j.x).sort((a, b) => a - b);
    const panel = Array.from({ length: 11 }, (_, i) => 2 + 2 * i);
    expect([xs(0), xs(2.5), xs(-2.5)]).toEqual([panel, panel, panel]);
    expect(shippedRaw('railway-truss').reference).toEqual(trussDraft().reference);
  });

  it('AC-M18-25: it costs $28,176, is stable at about 88%, the train crosses in about 18.67 s, and it passes the margin', () => {
    const level = railwayTruss();
    const d = trussReference(level);
    expect(costOf(level, d)).toBe(28176);
    const env = analyseDesign(level, d, { loadCase: 'envelope' });
    expect(env.stable).toBe(true);
    expect(env.critical!.utilisation).toBeGreaterThan(0.86);
    expect(env.critical!.utilisation).toBeLessThan(0.9);
    const sim = createSimulation(level, d).runUntilDone(70);
    expect(sim.outcome).toBe('win');
    expect(sim.duration).toBeGreaterThan(18.3);
    expect(sim.duration).toBeLessThan(19.1);
    const r = checkReference(level, d);
    expect([r.passes, r.robust]).toEqual([true, true]);
  });

  it('AC-M18-25: with the locomotive alone it is at about 76% and wins in about 11.35 s', () => {
    const level = locomotiveOnly();
    const env = staticMax(level, referenceJson());
    expect(env.critical!.utilisation).toBeGreaterThan(0.74);
    expect(env.critical!.utilisation).toBeLessThan(0.78);
    const sim = run(level, referenceJson());
    expect(sim.outcome).toBe('win');
    expect(sim.duration).toBeGreaterThan(11);
    expect(sim.duration).toBeLessThan(11.7);
  });

  it('AC-M18-25: 2 m above and below ($25,182) loses with the train (a chord pulled apart) and wins with the locomotive alone', () => {
    const level = railwayTruss();
    const box = twoMetreBox();
    expect(costOf(level, designIn(level, box))).toBe(25182);
    const r = run(level, box);
    expect(r.outcome).toBe('lose');
    expect(r.failure).toMatchObject({ material: 'steel', mode: 'tension' });
    expect(run(locomotiveOnly(), box).outcome).toBe('win');
  });

  it('AC-M18-25: the reference earns ★★ (budget $34,200, ★★ $29,630, ★★★ $25,050)', () => {
    const level = railwayTruss();
    expect([level.budget, level.stars!.two, level.stars!.three]).toEqual([34200, 29630, 25050]);
    expect(stars(level, 28176)).toBe(2);
  });
});

describe('AC-M18-25: calibration and known designs', () => {
  it('AC-M18-25: the stored calibration is $23,860 (the train, seed 1, 300 steps), a design that costs that', () => {
    const cal = shippedRaw('railway-truss').calibration as Cal;
    expect(cal, 'the level file keeps its calibration').toBeDefined();
    expect([cal.bestCost, cal.seed, cal.steps]).toEqual([23860, 1, 300]);
    const level = railwayTruss();
    expect(costOf(level, designIn(level, cal.design))).toBe(23860);
  });

  it('AC-M18-25: the four known designs ($23,860, $24,011, $28,176, $31,280) are stored in M15’s shape; each costs that, wins, passes the margin and earns ★★★, ★★★, ★★, ★', () => {
    const level = railwayTruss();
    const known = trussKnownFixture();
    for (const k of known) expect(Object.keys(k).sort()).toEqual(['by', 'cost', 'design', 'found', 'name']);
    expect(known.map((k) => k.cost)).toEqual([23860, 24011, 28176, 31280]);
    const members = [[33, 69], [33, 70], [33, 78], [33, 78]];
    const percent = [86, 93, 88, 76];
    known.forEach((k, i) => {
      const d = designIn(level, k.design);
      const what = `$${k.cost}`;
      expect([d.joints.length, d.members.length], what).toEqual(members[i]);
      expect(d.members.every((m) => m.material === 'road' || m.material === 'steel'), what).toBe(true);
      expect(costOf(level, d), what).toBe(k.cost);
      expect(Math.abs(analyseDesign(level, d, { loadCase: 'envelope' }).critical!.utilisation * 100 - percent[i]), what).toBeLessThanOrEqual(1);
      expect(knownDesignCost(level, 'level', d), `${what} passes the margin`).toBe(k.cost);
      expect(stars(level, k.cost), what).toBe([3, 3, 2, 1][i]);
    });
  });
});

describe('AC-M18-25: the wrong attempt (a truss above the track only)', () => {
  it('AC-M18-25: 22 joints, 45 members (12 road, 33 steel), $16,840, rule bottom-chord-tension; static stable, the road at about 258%', () => {
    const level = railwayTruss();
    expect(trussWrongFixture()).toMatchObject({ level: 'railway-truss', rule: 'bottom-chord-tension' });
    const json = trussWrongFixture().design as DesignJson;
    expect([json.joints.length, json.members.length, json.members.filter((m) => m.material === 'road').length]).toEqual([22, 45, 12]);
    expect(costOf(level, trussWrong(level))).toBe(16840);
    const env = analyseDesign(level, trussWrong(level), { loadCase: 'envelope' });
    expect(env.stable).toBe(true);
    expect(json.members.find((m) => m.id === env.critical!.id)!.material, 'the worst piece is road').toBe('road');
    expect(env.critical!.utilisation).toBeGreaterThan(2.5);
    expect(env.critical!.utilisation).toBeLessThan(2.65);
  });

  it('AC-M18-25: it loses after about 1.4 s: the road M6 is pulled apart at mid-span; the card is "A bridge is stretched hardest along the bottom"', () => {
    const level = railwayTruss();
    const d = trussWrong(level);
    const { result, vehicles } = playOut(level, d);
    expect([result.outcome, result.reason]).toEqual(['lose', 'vehicle_fell']);
    expect(result.failure).toMatchObject({ memberId: 'M6', material: 'road', mode: 'tension' });
    expect(result.failure!.time).toBeGreaterThan(1.2);
    expect(result.failure!.time).toBeLessThan(1.6);
    const card = diagnose({ level, design: d, result, vehicles });
    expect(card.rule).toBe('bottom-chord-tension');
    expect(card.card.title).toBe('A bridge is stretched hardest along the bottom'); // M23 revision: and no fixes
  });
});

describe('AC-M18-25: no lesson to check, and the tools on the world pack', () => {
  it('AC-M18-25: the level has no lesson row and no restricted run', () => {
    expect(worldPack().levels.map((l) => l.id), 'fixture check: the level is there').toContain('railway-truss');
    expect(runsFor('railway-truss')).toEqual([]);
    expect(lessonsFor('railway-truss')).toEqual([]);
    expect((shippedRaw('railway-truss').calibration as Cal | undefined)?.restricted ?? {}).toEqual({});
  });

  it('AC-M18-25: validate-levels --pack world passes with no errors (reference, margin, calibration, budget, stars, hints, card)', { timeout: 400_000 }, () => {
    // *Revised 2027-01-01 (test speed, the user agreed)*: the world-pack run is shared (tests/support/shared-tool.ts).
    const r = worldPackScript('validate-levels', 390_000); // M18c revision: six levels take longer
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toContain('railway-truss');
    expect(r.stdout).toContain('9 levels: 9 passed, 0 failed'); // M18d2 revision
    expect(r.stdout).not.toMatch(/✗/);
  });

  it('AC-M18-25: lessons --pack world prints "5 Railway truss  no lesson to check" and exits 0', { timeout: 400_000 }, () => {
    // *Revised 2027-01-01 (test speed, the user agreed)*: the world-pack run is shared (tests/support/shared-tool.ts).
    const r = worldPackScript('lessons', 390_000); // M18c revision: six levels take longer
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toMatch(/^\s*5 Railway truss\s+no lesson to check\s*$/m);
  });
});
