// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes. The $1,500 pier and the $5,142 reference are the frozen River crossing.
import { describe, expect, it, vi } from 'vitest';
import type { LevelSpec } from '../../../../src/core/level';
import { loadLevel } from '../../../../src/core/level-schema';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { checkFeasibility, heaviestVehicleId } from '../../../../src/validation/feasibility';
import { checkReference, costOf, heavierVehicles, nudgeDesign, runDesign, survivesMargin } from '../../../../src/validation/robustness';
import { designOf, loaded, rawFixture } from '../../../support/validation';
import { byId } from '../../../support/level-ids';
import { frozenRaw } from '../../../support/m16-frozen';

// These run whole analyses and simulations; on a slow runner with coverage on they need more than vitest's 5 s default.
vi.setConfig({ testTimeout: 60_000 });

const code = (l: LevelSpec, c: string) => checkFeasibility(l).checks.filter((x) => x.code === c);

describe('feasibility', () => {
  it('reach: a failure names the road ends and where the build area stops', () => {
    const raw = rawFixture('imp-reach');
    const l = loadLevel(raw);
    const fail = code(l, 'reach')[0];
    expect(fail.passed).toBe(false);
    expect(fail.message).toContain('the build area stops at x = 9 m');
  });

  it('supports: a pin and a roller at the same height pass; the failure message gives the rank', () => {
    const raw = rawFixture('imp-supports');
    const l = loadLevel(raw);
    expect(code(l, 'supports')[0].message).toMatch(/rank 1/);
    const ok = loadLevel({ ...raw, anchors: [{ id: 'A1', x: 0, y: 0, type: 'rock', support: 'pin' }, { id: 'A2', x: 8, y: 0, type: 'rock', support: 'roller' }] });
    expect(code(ok, 'supports')[0]).toMatchObject({ passed: true });
  });

  it('the cost lower bound: a passing message names the budget; with piers it adds their cost', () => {
    expect(code(LEVELS[0], 'cost-lower-bound')[0].message).toBe(`cost-lower-bound: the road alone costs at least $800, within the budget of $${LEVELS[0].budget.toLocaleString('en-US')}`);
    const river = frozenRaw('river-crossing') as ReturnType<typeof rawFixture>;
    const tight = loadLevel({ ...river, budget: 1700, stars: { two: 1600, three: 1500 }, reference: undefined, hints: undefined, why: undefined, calibration: undefined });
    const withPier = code(tight, 'cost-lower-bound').find((c) => c.variant === 'with-pier')!;
    expect(withPier.passed).toBe(false);
    expect(withPier.message).toBe('cost-lower-bound: the road and its pier cost at least $3,100 (16 m at $100/m, plus $1,500 for the pier), more than the budget of $1,700.');
    expect(withPier.lowerBound).toBe(3100);
  });

  it('a level with no road of its own uses its outermost anchors', () => {
    const { level } = loaded(rawFixture('fx-medium'));
    const noRoad = { ...level, road: undefined } as LevelSpec;
    expect(code(noRoad, 'cost-lower-bound')[0].lowerBound).toBe(800);
  });

  it('strength: a heavy convoy on weak anchors is a warning with the figure; an unstable mesh is flagged too', () => {
    const l = loadLevel(rawFixture('imp-strength'));
    const s = code(l, 'strength-heuristic')[0];
    expect(s).toMatchObject({ passed: false, severity: 'warning' });
    expect(s.worstCase).toBeGreaterThan(1);
    expect(s.message).toMatch(/at \d+% of capacity/);
    // Only a single column of grid points, with the road across it: nothing braces the road, so the mesh folds.
    const raw = rawFixture('fx-medium');
    const folded = loadLevel({ ...raw, buildArea: { minX: 0, minY: -0.5, maxX: 8, maxY: 0.5 }, anchors: [{ id: 'A1', x: 0, y: 0, type: 'rock', support: 'pin' }, { id: 'A2', x: 8, y: 0, type: 'rock', support: 'roller' }], reference: undefined, hints: undefined, why: undefined, calibration: undefined });
    const f = code(folded, 'strength-heuristic')[0];
    expect(f.passed).toBe(false);
    expect(f.message).toContain('unstable');
  });

  it('the heaviest vehicle of a convoy, and the car by default', () => {
    expect(heaviestVehicleId({ ...LEVELS[0], vehicles: ['car', 'heavy-truck', 'truck'] } as LevelSpec)).toBe('heavy-truck');
    expect(heaviestVehicleId({ ...LEVELS[0], vehicles: undefined } as LevelSpec)).toBe('car');
  });
});

describe('robustness', () => {
  const { level, reference } = loaded(rawFixture('fx-medium'));

  it('costs a design with its piers, and runs it to an outcome with a sentence that names the vehicle', () => {
    expect(costOf(level, reference!)).toBe(1821);
    expect(costOf(byId(LEVELS, 'river-crossing'), designOf(byId(LEVELS, 'river-crossing'), byId(LEVELS, 'river-crossing').reference))).toBe(5142);
    const ok = runDesign(level, reference!);
    expect(ok).toMatchObject({ what: null, banner: null });
    const broken = runDesign(level, { schemaVersion: 1, joints: [], members: [] });
    expect(broken.what).toMatch(/^the car (fell into the gap|was left hanging off the edge|got stuck|ran out of time)/);
  });

  it('describes a stalled vehicle, a timeout and a hanging vehicle', () => {
    const stall = { ...level, stallSeconds: 0.5 } as LevelSpec;
    const road = { schemaVersion: 1 as const, joints: [], members: [{ id: 'M1', a: 'A1', b: 'A3', material: 'road' as const }] };
    expect(runDesign(stall, road).what).not.toBeNull();
    const slow = { ...level, timeLimit: 0.2 } as LevelSpec;
    expect(runDesign(slow, reference!).what).toMatch(/ran out of time|fell|got stuck/);
  });

  it('a design over budget crosses but fails; a broken design fails without trials', () => {
    const over = checkReference({ ...level, budget: 100 } as LevelSpec, reference!);
    expect(over.passes).toBe(false);
    expect(over.message).toBe('reference-fails: the design crosses, but costs $1,821, over the budget of $100');
    const bad = checkReference(level, { schemaVersion: 1, joints: [], members: [] });
    expect(bad).toMatchObject({ passes: false, robust: false, failures: [] });
  });

  it('survivesMargin agrees with checkReference; nudges stay in range and are reproducible', () => {
    expect(survivesMargin(level, reference!)).toBe(true);
    const a = nudgeDesign(reference!, 3, level.gridSpacing);
    expect(nudgeDesign(reference!, 3, level.gridSpacing)).toEqual(a);
    expect(a.joints.every((j, i) => Math.abs(j.x - reference!.joints[i].x) <= 0.02 + 1e-12)).toBe(true);
    expect(heavierVehicles(level, 2)[0].mass).toBe(2400);
    const frag = loaded(rawFixture('fragile'));
    expect(survivesMargin(frag.level, frag.reference!)).toBe(false);
  });
});
