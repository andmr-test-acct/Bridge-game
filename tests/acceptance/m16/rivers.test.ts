// M16a acceptance: River crossing and Heavy river are redesigned in place (AC-M16-05 and AC-M16-06).
//
// Contract (docs/acceptance/M16-pier-placement.md, Conventions and the two criteria): the bundled level files src/levels/l03.json
// (River crossing) and src/levels/heavy-river.json use the new format: a `riverbed` and slots with only id, x and y (the
// price and bottom come from the rule). Their budgets and stars are exactly calibrate(calibration.bestCost, difficulty); the
// reference is calibration.design. Targets, probed 2026-12-16 (tests/fixtures/m16/probed-runs.json): River crossing best
// $6,212, budget $8,800, ★★ $7,660, ★★★ $6,520; Heavy river best $8,503, budget $11,450, ★★ $10,190, ★★★ $8,920. The build's
// own calibration may land a little differently, so the numbers are checked within 5% and the relations exactly.
import { describe, expect, it } from 'vitest';
import { costOf } from '../../../src/validation/robustness';
import { parseDesign } from '../../../src/core/design';
import type { LevelSpec, PierSlot } from '../../../src/core/level';
import { BUNDLED_LEVEL_JSON, LEVELS } from '../../../src/levels';
import { calibrate } from '../../../src/validation/calibrate';
import { validateLevelFully } from '../../../src/validation/validate';
import { byId } from '../../support/level-ids';
import { readFixture, probed, within, type RiverId } from './support/m16';

type Raw = Record<string, unknown> & { riverbed?: { points: { x: number; y: number }[] }; pierSlots: Record<string, unknown>[]; calibration: { bestCost: number; design: { piers?: string[]; members: { material: string }[] } } };
const rawOf = (id: string) => byId(BUNDLED_LEVEL_JSON as Raw[], id) as Raw;
const levelOf = (id: string) => byId(LEVELS, id) as LevelSpec & { calibration: Raw['calibration'] };
const before = (id: RiverId) => readFixture<Raw>(`before/${id}.json`);

// Revised 2026-12-17 (flat bed bottoms, the user's call after the M16b play-test): River crossing's deepest point is a flat 6 m to 10 m, Heavy
// river's 9.5 m to 10.5 m. Every slot keeps its x and depth, so SLOTS below is unchanged.
const BED: Record<RiverId, [number, number][]> = {
  'river-crossing': [[0, -5.4], [4, -5.9], [6, -8.4], [10, -8.4], [12, -5.9], [16, -5.4]],
  'heavy-river': [[0, -5.0], [6, -5.4], [8, -6.9], [9.5, -8.4], [10.5, -8.4], [12, -6.9], [14, -5.4], [20, -5.0]],
};
const SLOTS: Record<RiverId, [string, number, number, number][]> = {
  'river-crossing': [['P1', 8, 4, 3400], ['P2', 4, 1.5, 2150], ['P3', 12, 1.5, 2150]],
  'heavy-river': [['P1', 10, 4, 3400], ['P2', 6, 1, 1900], ['P3', 8, 2.5, 2650], ['P4', 12, 2.5, 2650], ['P5', 14, 1, 1900]],
};
/** Everything the criteria say stays the same. */
const UNCHANGED = ['id', 'name', 'terrain', 'anchors', 'buildArea', 'mirrorAxisX', 'road', 'goal', 'materials', 'vehicles', 'difficulty', 'gridSpacing', 'mood', 'pack'];

function sharedChecks(id: RiverId) {
  it(`AC-M16-0${id === 'river-crossing' ? 5 : 6}: ${id}: the riverbed and the slots are as in Conventions; no slot has its own cost or bottomY`, () => {
    const raw = rawOf(id);
    expect(raw.riverbed?.points.map((p) => [p.x, p.y])).toEqual(BED[id]);
    expect(raw.pierSlots.map((s) => [s.id, s.x, s.y])).toEqual(SLOTS[id].map(([n, x]) => [n, x, 0]));
    for (const s of raw.pierSlots) expect(Object.keys(s).sort(), `${id} ${String(s.id)}`).toEqual(['id', 'x', 'y']);
    const l = levelOf(id);
    expect((l.pierSlots as (PierSlot & { water: number })[]).map((s) => [s.id, s.water, s.cost])).toEqual(SLOTS[id].map(([n, , w, c]) => [n, w, c]));
  });

  it(`AC-M16-0${id === 'river-crossing' ? 5 : 6}: ${id}: terrain, anchors, road, build area, materials, vehicle and difficulty are unchanged`, () => {
    const was = before(id) as Record<string, unknown>;
    const now = rawOf(id) as Record<string, unknown>;
    for (const k of UNCHANGED) expect(now[k], k).toEqual(was[k]);
  });

  it(`AC-M16-0${id === 'river-crossing' ? 5 : 6}: ${id}: P1 keeps its ID and place, now in the deepest water`, () => {
    const was = before(id).pierSlots[0];
    const p1 = rawOf(id).pierSlots.find((s) => s.id === 'P1')!;
    expect([p1.x, p1.y]).toEqual([was.x, was.y]);
    const slots = levelOf(id).pierSlots as PierSlot[];
    expect(p1 && slots.find((s) => s.id === 'P1')!.bottomY).toBe(Math.min(...slots.map((s) => s.bottomY)));
  });
}

describe('AC-M16-05: River crossing is redesigned', () => {
  const id: RiverId = 'river-crossing';
  sharedChecks(id);

  it('AC-M16-05: budget and stars are exactly calibrate(calibration.bestCost, 5), and near the probed $8,800, $7,660, $6,520', () => {
    const l = levelOf(id);
    expect(l.difficulty).toBe(5);
    const want = calibrate(l.calibration.bestCost, 5);
    expect([l.budget, l.stars]).toEqual([want.budget, want.stars]);
    const p = probed(id);
    expect(within(l.calibration.bestCost, 6212, 0.05), `best ${l.calibration.bestCost}`).toBe(true);
    expect(within(l.budget, p.budget, 0.05), `budget ${l.budget}`).toBe(true);
    expect(within(l.stars!.two, p.stars.two, 0.05), `★★ ${l.stars!.two}`).toBe(true);
    expect(within(l.stars!.three, p.stars.three, 0.05), `★★★ ${l.stars!.three}`).toBe(true);
  });

  it('AC-M16-05: the reference is calibration.design: one pier in 1.5 m of water, and it earns ★★★', () => {
    const l = levelOf(id);
    expect(l.reference).toEqual(l.calibration.design);
    const piers = l.calibration.design.piers ?? [];
    expect(piers, 'one pier').toHaveLength(1);
    expect(piers, 'P2, by the tie rule (Q3)').toEqual(['P2']);
    const slot = (l.pierSlots as (PierSlot & { water: number })[]).find((s) => s.id === piers[0])!;
    expect(slot.water).toBe(1.5);
    const d = parseDesign(JSON.stringify(l.reference), { anchorIds: [...l.anchors, ...l.pierSlots!].map((a) => a.id) });
    expect(costOf(l, d)).toBeLessThanOrEqual(l.stars!.three);
    expect(l.calibration.bestCost).toBe(costOf(l, d));
  });

  it('AC-M16-05: validate-levels passes the level, with the cost-lower-bound info line', () => {
    const rep = validateLevelFully(rawOf(id), { index: 5 });
    expect(rep.checks.filter((c) => c.status === 'fail').map((c) => c.message), 'no failed check').toEqual([]);
    expect(rep.status).not.toBe('fail');
    for (const name of ['reference', 'margin', 'calibration', 'hints']) expect(rep.checks.find((c) => c.name === name)?.status, name).toBe('pass');
    const info = rep.checks.find((c) => c.name === 'feasibility' && c.status === 'info');
    expect(info?.message).toMatch(/^cost-lower-bound: the road and its piers cost at least \$9,300 \(16 m at \$100\/m, plus \$7,700 for the piers\), more than the budget of \$[\d,]+\. \(with every pier bought\): the other variant works, so this passes$/);
    expect(rep.checks.filter((c) => c.status === 'warn').map((c) => c.message), 'no warnings, in particular no floor-lowered').toEqual([]);
  }, 120_000);
});

describe('AC-M16-06: Heavy river is redesigned as "a pier, or steel"', () => {
  const id: RiverId = 'heavy-river';
  sharedChecks(id);

  it('AC-M16-06: budget and stars are exactly calibrate(calibration.bestCost, 8), and near the probed $11,450, $10,190, $8,920', () => {
    const l = levelOf(id);
    expect(l.difficulty).toBe(8);
    const want = calibrate(l.calibration.bestCost, 8);
    expect([l.budget, l.stars]).toEqual([want.budget, want.stars]);
    const p = probed(id);
    expect(within(l.calibration.bestCost, 8503, 0.05), `best ${l.calibration.bestCost}`).toBe(true);
    expect(within(l.budget, p.budget, 0.05), `budget ${l.budget}`).toBe(true);
    expect(within(l.stars!.two, p.stars.two, 0.05)).toBe(true);
    expect(within(l.stars!.three, p.stars.three, 0.05)).toBe(true);
  });

  it('AC-M16-06: the reference is calibration.design: two piers in the shallows (P2 and P5), all wood, and it earns ★★★', () => {
    const l = levelOf(id);
    expect(l.reference).toEqual(l.calibration.design);
    expect([...(l.calibration.design.piers ?? [])].sort()).toEqual(['P2', 'P5']);
    const materials = new Set(l.calibration.design.members.map((m) => m.material));
    expect([...materials].sort(), 'all wood (and the road)').toEqual(['road', 'wood']);
    const d = parseDesign(JSON.stringify(l.reference), { anchorIds: [...l.anchors, ...l.pierSlots!].map((a) => a.id) });
    expect(costOf(l, d)).toBeLessThanOrEqual(l.stars!.three);
  });

  it('AC-M16-06: the steel check runs with no pier: the stored no-pier-no-steel result is null; tags stay river, truss, steel', () => {
    const l = levelOf(id);
    const r = (l.calibration as { restricted?: Record<string, { bestCost: number | null; design: unknown }> }).restricted ?? {};
    expect(r['no-pier-no-steel'], 'the result is stored').toBeDefined();
    expect(r['no-pier-no-steel']).toMatchObject({ bestCost: null, design: null });
    expect(l.tags).toEqual(['river', 'truss', 'steel']);
  });

  it('AC-M16-06: validate-levels passes the level, with the cost-lower-bound info line', () => {
    const rep = validateLevelFully(rawOf(id), { index: 8 });
    expect(rep.checks.filter((c) => c.status === 'fail').map((c) => c.message), 'no failed check').toEqual([]);
    for (const name of ['reference', 'margin', 'calibration', 'hints']) expect(rep.checks.find((c) => c.name === name)?.status, name).toBe('pass');
    const info = rep.checks.find((c) => c.name === 'feasibility' && c.status === 'info');
    expect(info?.message).toMatch(/cost-lower-bound: the road and its piers cost at least \$14,500 \(20 m at \$100\/m, plus \$12,500 for the piers\), more than the budget of \$[\d,]+\./);
    expect(rep.checks.filter((c) => c.status === 'warn').map((c) => c.message)).toEqual([]);
  }, 120_000);
});
