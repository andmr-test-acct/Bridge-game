// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes. The $1,600 road and $1,500 pier arithmetic is the frozen River crossing's (the new one has three slots, and buying all of them is over its budget: AC-M16-05).
// M10 acceptance: the feasibility checks, step 1 (AC-M10-01 to 05).
//
// Contract (docs/acceptance/M10-validation.md, Conventions), src/validation/feasibility.ts (DOM-free):
//   checkFeasibility(level: LevelSpec): FeasibilityReport
//     FeasibilityReport = { passed: boolean; checks: FeasibilityCheck[] }
//     FeasibilityCheck = { code: 'reach' | 'supports' | 'cost-lower-bound' | 'strength-heuristic';
//                          variant: 'no-pier' | 'with-pier' | null;   // null on a level without pier slots
//                          passed: boolean; severity: 'error' | 'warning'; message: string }
//   On a level with pier slots, reach, supports and cost run twice (no pier, every pier bought), each its own check;
//   the level fails one only if both variants fail. The strength heuristic is a warning (decision 4): it never makes
//   `passed` false. Messages start with their reason code.
// Fixtures: tests/fixtures/validation/imp-*.json; each test first checks the fixture is what it says.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../../src/core/level';
import { loadLevel } from '../../../../src/core/level-schema';
import { MATERIALS } from '../../../../src/core/materials';
import { VEHICLES } from '../../../../src/core/vehicles';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { checkFeasibility } from '../../../../src/validation/feasibility';
import { rawFixture, type Raw } from '../../../support/validation';
import { byId, starterLevelsOf } from '../../../support/level-ids';
import { frozenRaw } from '../../../support/m16-frozen';

interface FeasibilityCheck {
  code: 'reach' | 'supports' | 'cost-lower-bound' | 'strength-heuristic';
  variant: 'no-pier' | 'with-pier' | null;
  passed: boolean;
  severity: 'error' | 'warning';
  message: string;
}
interface FeasibilityReport {
  passed: boolean;
  checks: FeasibilityCheck[];
}

const feasibility = (level: LevelSpec) => checkFeasibility(level) as FeasibilityReport;
const level = (raw: Raw) => loadLevel(raw) as LevelSpec;
const checksOf = (r: FeasibilityReport, code: FeasibilityCheck['code']) => r.checks.filter((c) => c.code === code);
const failed = (r: FeasibilityReport, code: FeasibilityCheck['code']) => checksOf(r, code).every((c) => !c.passed);

// ---- AC-M10-01 ----

describe('AC-M10-01: reach', () => {
  it('AC-M10-01: imp-reach: (fixture check) the build area stops 3 m short of the far bank; rejected with reach and the exact message', () => {
    const raw = rawFixture('imp-reach');
    const l = level(raw);
    expect(l.road!.end.x - l.buildArea.maxX, 'fixture check: more than 2 m short').toBeGreaterThan(MATERIALS.road.maxLength);
    const r = feasibility(l);
    expect(r.passed).toBe(false);
    const [reach] = checksOf(r, 'reach');
    expect(reach).toMatchObject({ passed: false, severity: 'error' });
    expect(reach.message).toBe('reach: no chain of road pieces (2 m each at most) can get from x = 0 m to x = 12 m; the build area stops at x = 9 m');
  });

  it('AC-M10-01: a build area that stops exactly 2 m short still reaches (links are at most the road’s maximum length)', () => {
    const raw = rawFixture('imp-reach');
    raw.buildArea = { minX: -1, minY: -4, maxX: 10, maxY: 4 };
    expect(checksOf(feasibility(level(raw)), 'reach').every((c) => c.passed)).toBe(true);
  });

  it('AC-M10-01: each bundled level’s road is reachable', () => {
    for (const l of LEVELS) expect(checksOf(feasibility(l), 'reach').some((c) => c.passed), l.id).toBe(true);
  });
});

// ---- AC-M10-02 ----

describe('AC-M10-02: supports', () => {
  it('AC-M10-02: imp-supports: (fixture check) a single roller; rejected with supports', () => {
    const raw = rawFixture('imp-supports');
    expect(raw.anchors).toEqual([expect.objectContaining({ support: 'roller' })]);
    const r = feasibility(level(raw));
    expect(r.passed).toBe(false);
    expect(failed(r, 'supports')).toBe(true);
    expect(checksOf(r, 'supports')[0].message.startsWith('supports:')).toBe(true);
  });

  const withAnchors = (supports: ('pin' | 'roller')[]) => {
    const raw = rawFixture('imp-supports');
    raw.anchors = supports.map((support, i) => ({ id: `A${i + 1}`, x: i === 0 ? 0 : 8, y: 0, type: 'rock', support }));
    return feasibility(level(raw));
  };
  it('AC-M10-02: two rollers and no pin are rejected; two pins, or a pin and a roller, pass', () => {
    expect(failed(withAnchors(['roller', 'roller']), 'supports'), 'two rollers').toBe(true);
    expect(checksOf(withAnchors(['pin', 'pin']), 'supports').every((c) => c.passed), 'two pins').toBe(true);
    expect(checksOf(withAnchors(['pin', 'roller']), 'supports').every((c) => c.passed), 'a pin and a roller').toBe(true);
  });
});

// ---- AC-M10-03 ----

describe('AC-M10-03: the cost lower bound', () => {
  it('AC-M10-03: imp-budget: (fixture check) an 8 m road at $100/m is $800; rejected with the exact message', () => {
    const raw = rawFixture('imp-budget');
    const l = level(raw);
    const length = Math.hypot(l.road!.end.x - l.road!.start.x, l.road!.end.y - l.road!.start.y);
    expect(length * MATERIALS.road.costPerMetre, 'fixture check').toBe(800);
    expect(l.budget).toBe(700);
    const r = feasibility(l);
    expect(r.passed).toBe(false);
    const [c] = checksOf(r, 'cost-lower-bound');
    expect(c).toMatchObject({ passed: false, severity: 'error' });
    expect(c.message).toBe('cost-lower-bound: the road alone costs at least $800 (8 m at $100/m), more than the budget of $700.');
  });
});

// ---- AC-M10-04 ----

describe('AC-M10-04: the strength heuristic (a warning)', () => {
  it('AC-M10-04: imp-strength: (fixture check) the 7.2 t vehicle outweighs every anchor together; flagged as a warning that doesn’t fail the level', () => {
    const raw = rawFixture('imp-strength');
    const l = level(raw);
    const weight = (VEHICLES['heavy-truck'].mass * 9.81) / 1000;
    const grip = l.anchors.reduce((s, a) => s + (a.capacity ?? Infinity), 0);
    expect(weight, 'fixture check: more weight than the anchors can hold').toBeGreaterThan(grip);
    const r = feasibility(l);
    const [s] = checksOf(r, 'strength-heuristic');
    expect(s).toMatchObject({ passed: false, severity: 'warning' });
    expect(s.message.startsWith('strength-heuristic')).toBe(true);
    expect(r.passed, 'a warning, not a failure (decision 4)').toBe(true);
  });

  // Revised 2026-11-29 (M11): the three starter levels are unflagged; M11 decision 7 allows a warning on a new level
  // (Marsh's soil anchor can sit at 101% under the truck).
  it('AC-M10-04: no starter level is flagged, and the check takes under 5 s per level', () => {
    for (const l of starterLevelsOf(LEVELS)) {
      const t0 = performance.now();
      const r = feasibility(l);
      const ms = performance.now() - t0;
      expect(checksOf(r, 'strength-heuristic').every((c) => c.passed), `${l.id} not flagged`).toBe(true);
      expect(ms, `${l.id}: ${ms.toFixed(0)} ms`).toBeLessThan(5000);
    }
  });
});

// ---- AC-M10-05 ----

describe('AC-M10-05: with and without the pier', () => {
  it('AC-M10-05: River crossing: reach, supports and cost each run without the pier and with it, on their own lines, and all pass', () => {
    const river = byId(LEVELS, 'river-crossing'); // by ID (M11 decision 1)
    expect(river.pierSlots?.length, 'fixture check: a pier slot').toBeGreaterThan(0);
    const r = feasibility(river);
    for (const code of ['reach', 'supports', 'cost-lower-bound'] as const) {
      const cs = checksOf(r, code);
      expect(cs.map((c) => c.variant).sort(), code).toEqual(['no-pier', 'with-pier']);
      expect(cs.every((c) => c.passed), code).toBe(true);
    }
    expect(r.passed).toBe(true);
  });

  it('AC-M10-05: a level fails a check only if both variants fail', () => {
    const river = frozenRaw('river-crossing') as Raw;
    // A budget between the road alone ($1,600) and the road plus the pier ($3,100): only the pier variant fails.
    const between = feasibility(level({ ...river, budget: 2000, stars: { two: 1900, three: 1800 } }));
    const cost = checksOf(between, 'cost-lower-bound');
    expect(cost.find((c) => c.variant === 'no-pier')?.passed).toBe(true);
    expect(cost.find((c) => c.variant === 'with-pier')?.passed).toBe(false);
    expect(between.passed, 'one variant passing is enough').toBe(true);
    // Below the road alone: both fail.
    expect(feasibility(level({ ...river, budget: 1500, stars: { two: 1400, three: 1300 } })).passed).toBe(false);

    // One roller anchor: without the pier the supports fail; with the pier (a pin) they pass.
    const roller: Raw = { ...river, anchors: [{ id: 'A1', x: 0, y: 0, type: 'rock', support: 'roller' }], reference: undefined };
    delete roller.hints; // hints and why need a reference (M8, M9), as in robustness.test.ts
    delete roller.why;
    delete roller.calibration; // Revised 2026-11-29 (M11): River crossing now stores a calibrated design, which uses the pier and the old anchors
    const supports = checksOf(feasibility(level(roller)), 'supports');
    expect(supports.find((c) => c.variant === 'no-pier')?.passed).toBe(false);
    expect(supports.find((c) => c.variant === 'with-pier')?.passed).toBe(true);
  });
});
