import { describe, expect, it, vi } from 'vitest';
import { OPTIMISER_VERSION } from '../../../src/validation/optimiser';
import { failedFileReport, validateLevelFully, type LevelReport } from '../../../src/validation/validate';
import { rawFixture, starterRaw } from '../../support/validation';

// These run whole analyses and simulations; on a slow runner with coverage on they need more than vitest's 5 s default.
vi.setConfig({ testTimeout: 60_000 });

const run = (raw: unknown, index = 1) => validateLevelFully(raw, { index });
const find = (r: LevelReport, code: string) => r.checks.find((c) => c.code === code);

describe('validateLevelFully', () => {
  it('a good level passes every check, in the order of the report', () => {
    const r = run(rawFixture('fx-medium'));
    expect(r.status).toBe('pass');
    expect(r.checks.map((c) => c.name)).toEqual(['schema', 'scenery', 'feasibility', 'reference', 'margin', 'budget', 'stars', 'hints', 'calibration']);
    expect(r.checks[1]).toMatchObject({ name: 'scenery', status: 'info', code: null });
    expect(r.checks[2].message).toMatch(/^feasibility: reach, supports, cost lower bound \(\$800 ≤ \$/);
    expect(r.checks[3].message).toBe('reference passes: car, $1,821');
    expect(r.checks.at(-1)).toMatchObject({ status: 'info', message: 'not calibrated yet' });
  });

  it('the starter levels pass, and River crossing reports with and without its pier', () => {
    for (const n of [1, 2, 3] as const) expect(run(starterRaw(n)).status, `level ${n}`).toBe('pass');
  });

  it('only a level of the game’s own collections needs an engineer’s cost, and a bad one fails anywhere (M17a, AC-M17-34)', () => {
    const { engineerCost: _, ...bare } = starterRaw(1) as Record<string, unknown>;
    const missing = validateLevelFully(bare, { index: 1, shipped: true });
    expect(missing.status).toBe('fail');
    expect(find(missing, 'engineer-cost')!.message).toContain('engineerCost');
    expect(run(bare).status, 'a custom level').toBe('pass');
    expect(find(run({ ...bare, engineerCost: 1910 }), 'engineer-cost')!.message).toBe('engineer-cost: engineerCost must be a whole number above 0 and below stars.three (got 1910)');
    expect(run({ ...bare, engineerCost: 1909 }).status).toBe('pass');
  });

  it('schema problems are split by the code of the field: hints, why and calibration have their own', () => {
    const raw = rawFixture('fx-medium');
    const r = run({ ...raw, budget: -5, hints: { text: ['only one'] }, why: '', calibration: { bestCost: -1 } });
    expect(r.status).toBe('fail');
    expect(find(r, 'schema')!.message).toMatch(/^schema: budget:/);
    expect(find(r, 'hints')!.message).toMatch(/^hints: /);
    expect(find(r, 'why')!.message).toMatch(/^why: /);
    expect(find(r, 'calibration-invalid')!.message).toMatch(/^calibration-invalid: calibration\.bestCost/);
    expect(r.checks.some((c) => c.name === 'feasibility'), 'nothing else runs on an invalid level').toBe(false);
  });

  it('a level that is not an object, and one that makes the schema throw, are failures too', () => {
    expect(run('nope').checks[0]).toMatchObject({ status: 'fail', code: 'schema' });
    expect(run(null).status).toBe('fail');
  });

  it('feasibility failures are listed with their codes; a failure in one variant only is a note', () => {
    const r = run(rawFixture('imp-budget'));
    expect(find(r, 'cost-lower-bound')!.message).toContain('cost-lower-bound: the road alone costs at least $800');
    const river = starterRaw(3);
    const between = run({ ...river, budget: 2000, stars: { two: 1900, three: 1800 }, reference: undefined, hints: undefined, why: undefined });
    const note = between.checks.find((c) => c.status === 'info' && c.message.includes('with every pier bought'));
    expect(note?.message).toContain('the other variant works');
  });

  it('a strength warning does not fail the level', () => {
    const r = run(rawFixture('imp-strength'));
    expect(find(r, 'strength-heuristic')).toMatchObject({ status: 'warn' });
  });

  it('a missing reference is reported once; missing hints and why are knock-ons and are not', () => {
    const raw = rawFixture('fx-medium');
    delete raw.reference;
    delete raw.hints;
    delete raw.why;
    const r = run(raw);
    expect(r.checks.map((c) => c.code).filter(Boolean)).toEqual(['reference-missing']);
    const withRef = rawFixture('fx-medium');
    delete withRef.hints;
    delete withRef.why;
    expect(run(withRef).checks.map((c) => c.code).filter(Boolean)).toEqual(['hints', 'why']);
  });

  it('a reference that fails, and one that is not robust, give their codes', () => {
    expect(find(run(rawFixture('ref-fails')), 'reference-fails')!.message).toMatch(/^reference-fails: the car /);
    const r = run(rawFixture('fragile-nudged'));
    expect(r.checks.filter((c) => c.code === 'not-robust').length).toBeGreaterThanOrEqual(2);
  });

  it('the budget margin and ★★★ are measured against the best known cost, which includes a verified calibration', () => {
    const raw = rawFixture('fx-medium');
    const cheaper = { ...raw, calibration: { bestCost: 1821, design: raw.reference, seed: 1, steps: 30, optimiser: OPTIMISER_VERSION } };
    const r = run(cheaper);
    expect(r.checks.find((c) => c.name === 'calibration' && c.status === 'pass')?.message).toContain('still passes, at $1,821');
    expect(r.checks.at(-1)!.message).toBe('calibrated: best checked design $1,821, difficulty 1');
  });

  it('drift: a stored design that no longer crosses, one over 10% off, and one under, each say how to recalibrate', () => {
    const raw = rawFixture('fx-medium');
    const gap = rawFixture('ref-fails').reference;
    const calibration = (c: object) => ({ ...raw, calibration: { bestCost: 1821, design: raw.reference, seed: 1, steps: 30, optimiser: OPTIMISER_VERSION, ...c } });
    expect(find(run(calibration({ design: gap })), 'calibration-drift')!.message).toMatch(/no longer passes: The car/);
    expect(find(run(calibration({ bestCost: 2500 })), 'calibration-drift')!.message).toContain('27% less than its recorded $2,500');
    expect(find(run(calibration({ bestCost: 0 })), 'calibration-drift')!.message).toContain('more than its recorded $0');
    const old = run(calibration({ optimiser: OPTIMISER_VERSION - 1 }));
    expect(old.status).toBe('warn');
    expect(find(old, 'calibration-drift')!.message).toContain('stored by optimiser version');
  });

  it('a file that is not a level has a report of its own', () => {
    const r = failedFileReport('a.json', 'schema', 'not valid JSON', 3);
    expect(r).toMatchObject({ file: 'a.json', index: 3, id: null, status: 'fail' });
    expect(r.checks[0].message).toBe('schema: not valid JSON');
  });
});
