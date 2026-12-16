// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
// M10 acceptance: the reference passes (AC-M10-06), the robustness margin (AC-M10-07), and a fragile reference is
// rejected (AC-M10-08).
//
// Contract (docs/acceptance/M10-validation.md, Conventions), DOM-free:
//   src/validation/random.ts: mulberry32(seed: number): () => number — the only randomness; seeded, never the clock.
//   src/validation/robustness.ts:
//     checkReference(level: LevelSpec, design: Design, opts?: { seeds?: number[] }): RobustnessReport
//       RobustnessReport = { passes: boolean;          // the normal run passes (a win, cost within the budget)
//                            message: string | null;   // "reference-fails: …" when it doesn't
//                            robust: boolean;          // every margin trial survived
//                            failures: { trial: 'heavier' | 'nudged'; seed: number | null; message: string }[] }
//       All trials run; every failure is listed. Messages: "not-robust: with every vehicle 10% heavier, the truck fell
//       into the gap (…banner…)", "not-robust: in nudged trial 3 (seed 3), …".
//     heavierVehicles(level: LevelSpec, factor?: number): Vehicle[]   the level's vehicles, mass × factor (1.1)
//     nudgeDesign(design: Design, seed: number, gridSpacing: number): Design
//       trial k: mulberry32(k) gives each free joint, in the design's joint order, an x then a y offset, each
//       uniform in [−0.02 × gridSpacing, +0.02 × gridSpacing]. Anchors and piers never move.
//   src/validation/validate.ts: validateLevelFully(raw: unknown, opts?: { index?: number; file?: string }): LevelReport
//     LevelReport = { file: string | null; id: string | null; name: string | null; status: 'pass' | 'warn' | 'fail';
//                     checks: { name: string; status: 'pass' | 'warn' | 'fail' | 'info'; code: string | null; message: string }[] }
// Fixtures: tests/fixtures/validation/{fragile,ref-fails,fx-medium}.json, and the bundled levels.
import { describe, expect, it, vi } from 'vitest';
import type { Design } from '../../../../src/core/design';
import type { LevelSpec } from '../../../../src/core/level';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { levelVehicles } from '../../../../src/physics/dynamic/simulation';
import { mulberry32 } from '../../../../src/validation/random';
import { checkReference, heavierVehicles, nudgeDesign } from '../../../../src/validation/robustness';
import { validateLevelFully } from '../../../../src/validation/validate';
import { costOf, designOf, failingTrials, heavier, loaded, mulberry32Reference, nudgedReference, rawFixture, runDesign, survives } from '../../../support/validation';
import { byId } from '../../../support/level-ids';

interface RobustnessReport {
  passes: boolean;
  message: string | null;
  robust: boolean;
  failures: { trial: 'heavier' | 'nudged'; seed: number | null; message: string }[];
}
interface LevelReport {
  file: string | null;
  id: string | null;
  name: string | null;
  status: 'pass' | 'warn' | 'fail';
  checks: { name: string; status: 'pass' | 'warn' | 'fail' | 'info'; code: string | null; message: string }[];
}
const check = (level: LevelSpec, design: Design) => checkReference(level, design) as RobustnessReport;
const fully = (raw: unknown, opts = {}) => validateLevelFully(raw, opts) as LevelReport;
const failedCodes = (r: LevelReport) => r.checks.filter((c) => c.status === 'fail').map((c) => c.code);
const referenceOf = (level: LevelSpec) => designOf(level, level.reference);

// ---- AC-M10-07 ----

describe('AC-M10-07: the robustness margin', () => {
  it('AC-M10-07: mulberry32 is the published algorithm: the same values for seeds 1 to 5', () => {
    for (let seed = 1; seed <= 5; seed++) {
      const a = mulberry32(seed) as () => number;
      const b = mulberry32Reference(seed);
      for (let i = 0; i < 10; i++) expect(a(), `seed ${seed}, value ${i}`).toBe(b());
    }
  });

  it('AC-M10-07: nudged trial k moves each free joint by mulberry32(k)’s x then y offset, within ±2% of the grid; anchors and piers stay', () => {
    const river = byId(LEVELS, 'river-crossing'); // by ID (M11 decision 1)
    const ref = referenceOf(river);
    for (let k = 1; k <= 5; k++) {
      const random = vi.spyOn(Math, 'random');
      const got = nudgeDesign(ref, k, river.gridSpacing) as Design;
      expect(random, 'no Math.random').not.toHaveBeenCalled();
      random.mockRestore();
      const want = nudgedReference(ref, k, river.gridSpacing);
      expect(got.joints.map((j) => j.id)).toEqual(ref.joints.map((j) => j.id));
      got.joints.forEach((j, i) => {
        expect(j.x, `trial ${k}, ${j.id}.x`).toBeCloseTo(want.joints[i].x, 12);
        expect(j.y, `trial ${k}, ${j.id}.y`).toBeCloseTo(want.joints[i].y, 12);
        expect(Math.abs(j.x - ref.joints[i].x)).toBeLessThanOrEqual(0.02 * river.gridSpacing + 1e-12);
        expect(Math.abs(j.y - ref.joints[i].y)).toBeLessThanOrEqual(0.02 * river.gridSpacing + 1e-12);
      });
      expect(got.members).toEqual(ref.members);
      expect(got.piers).toEqual(ref.piers);
    }
  });

  it('AC-M10-07: the heavier trial multiplies every vehicle’s mass by 1.1 and leaves the axle shares alone', () => {
    for (const l of [byId(LEVELS, 'soft-ground'), { ...byId(LEVELS, 'soft-ground'), vehicles: ['car', 'truck'] } as LevelSpec]) {
      const got = heavierVehicles(l) as ReturnType<typeof levelVehicles>;
      const base = levelVehicles(l);
      expect(got.map((v) => v.id)).toEqual(base.map((v) => v.id));
      got.forEach((v, i) => {
        expect(v.mass).toBeCloseTo(base[i].mass * 1.1, 9);
        expect(v.axles).toEqual(base[i].axles);
      });
    }
  });

  it('AC-M10-07: First crossing and River crossing survive every trial; checkReference agrees with the trials run here', () => {
    for (const l of [LEVELS[0], byId(LEVELS, 'river-crossing')]) {
      const ref = referenceOf(l);
      expect(failingTrials(l, ref), `fixture check: ${l.id} survives the margin`).toEqual([]);
      expect(check(l, ref), l.id).toMatchObject({ passes: true, message: null, robust: true, failures: [] });
    }
  });
});

// ---- AC-M10-06 ----

describe('AC-M10-06: the reference passes', () => {
  it('AC-M10-06: a level without a reference is rejected with reference-missing', () => {
    const raw = rawFixture('fx-medium');
    delete raw.reference;
    delete raw.hints; // hints need a reference (AC-M8-10); only the missing reference is under test here
    delete raw.why;
    const r = fully(raw, { index: 1 });
    expect(r.status).toBe('fail');
    expect(failedCodes(r)).toContain('reference-missing');
  });

  it('AC-M10-06: ref-fails: (fixture check) the car falls into the gap; rejected with reference-fails, giving the outcome, reason and banner', () => {
    const raw = rawFixture('ref-fails');
    const { level, reference } = loaded(raw);
    const run = runDesign(level, reference!);
    expect(run.result, 'fixture check: the reference loses').toMatchObject({ outcome: 'lose', reason: 'vehicle_fell' });
    const c = check(level, reference!);
    expect(c.passes).toBe(false);
    expect(c.message!.startsWith('reference-fails: the car ')).toBe(true);
    // Revised 2026-11-29 (from the M10 build): the banner goes in brackets only when it says more than the sentence does.
    // Here it only repeats it, so there is no bracket.
    expect(run.banner, 'fixture check: the banner restates the sentence').toBe('The car was left hanging off the edge.');
    expect(c.message).toBe('reference-fails: the car was left hanging off the edge');
    const r = fully(raw, { index: 1 });
    expect(r.status).toBe('fail');
    expect(failedCodes(r)).toContain('reference-fails');
    expect(r.checks.find((x) => x.code === 'reference-fails')!.message).toBe(c.message);
  });

  it('AC-M10-06: a reference over the budget doesn’t pass', () => {
    const raw = rawFixture('fx-medium');
    const { level, reference } = loaded(raw);
    expect(survives(runDesign(level, reference!)), 'fixture check: it crosses').toBe(true);
    raw.budget = costOf(level, reference!) - 1;
    raw.stars = { two: (raw.budget as number) - 10, three: (raw.budget as number) - 20 };
    const over = loaded(raw);
    expect(check(over.level, over.reference!).passes).toBe(false);
  });

  it('AC-M10-06: River crossing’s reference passes with the pier it buys, under the level’s own vehicles', () => {
    const river = byId(LEVELS, 'river-crossing'); // by ID (M11 decision 1)
    const ref = referenceOf(river);
    expect(ref.piers, 'fixture check').toEqual(['P1']);
    expect(check(river, ref).passes).toBe(true);
  });
});

// ---- AC-M10-08 ----

describe('AC-M10-08: a fragile reference is rejected', () => {
  it('AC-M10-08: fragile: (fixture check) it passes normally but not with every vehicle 10% heavier; rejected with not-robust, naming the trial', () => {
    const raw = rawFixture('fragile');
    const { level, reference } = loaded(raw);
    expect(survives(runDesign(level, reference!)), 'fixture check: passes normally').toBe(true);
    const heavy = runDesign(level, reference!, heavier(level));
    expect(survives(heavy), 'fixture check: fails heavier').toBe(false);
    expect(failingTrials(level, reference!), 'fixture check: only the heavier trial fails').toEqual(['heavier']);

    const c = check(level, reference!);
    expect(c).toMatchObject({ passes: true, robust: false });
    expect(c.failures.map((f) => [f.trial, f.seed])).toEqual([['heavier', null]]);
    expect(c.failures[0].message).toMatch(/^not-robust: with every vehicle 10% heavier, the truck (fell into the gap|was left hanging off the edge) \(/);
    expect(c.failures[0].message).toContain(`(${heavy.banner})`);

    const r = fully(raw, { index: 1 });
    expect(r.status).toBe('fail');
    expect(failedCodes(r)).toContain('not-robust');
  });

  it('AC-M10-08: every trial runs and every failure is listed; a nudged failure names its seed', () => {
    // fragile-nudged: Soft ground at 37.04 kN, right at the edge. The list must match the trials run here, each nudged
    // one naming "nudged trial k (seed k)".
    const { level, reference } = loaded(rawFixture('fragile-nudged'));
    expect(survives(runDesign(level, reference!)), 'fixture check: passes normally').toBe(true);
    const want = failingTrials(level, reference!);
    expect(want, 'fixture check: the heavier trial and nudged trials 1 and 4 fail').toEqual(['heavier', 'nudged 1', 'nudged 4']);
    const c = check(level, reference!);
    expect(c).toMatchObject({ passes: true, robust: false });
    const got = c.failures.map((f) => (f.trial === 'heavier' ? 'heavier' : `nudged ${f.seed}`));
    expect(got).toEqual(want);
    for (const f of c.failures.filter((x) => x.trial === 'nudged')) expect(f.message).toContain(`in nudged trial ${f.seed} (seed ${f.seed})`);
  });
});
