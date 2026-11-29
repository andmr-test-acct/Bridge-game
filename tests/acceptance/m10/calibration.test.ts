// M10 acceptance: calibration (AC-M10-11), and the drift checks (AC-M10-12).
//
// Contract (docs/acceptance/M10-validation.md, Conventions), DOM-free:
//   src/validation/calibrate.ts: calibrate(bestCost: number, difficulty: number | undefined):
//     { budget: number; stars: { two: number; three: number } }
//       budget = c × f rounded up to $50, f = 1.5 − 0.2 × (d − 1) / 9; ★★★ = c × 1.05 rounded down to $10, never below
//       c; ★★ = halfway between ★★★ and the budget, rounded to $10. Without a difficulty it throws
//       "difficulty: needed to calibrate the budget (1 easiest to 10 hardest)".
//   src/validation/optimiser.ts: optimiseLevel(level, { seed, steps }), OPTIMISER_VERSION (see optimiser.test.ts).
//   src/validation/validate.ts: validateLevelFully(raw, { index }) runs the quick drift check on a stored
//     calibration: its design must still pass with the margin (else calibration-drift, with the run's banner), and
//     its cost must be within 10% of calibration.bestCost ("Level N (id): the stored best design now costs $X, P%
//     more than its recorded $Y. Recalibrate with `npm run optimize-level -- id --write`"). An older
//     calibration.optimiser is only a warning.
//   The tool: optimize-level without --write prints "Would set: budget $A → $B; ★★ $C → $D; ★★★ $E → $F." and writes
//   nothing; with --write it sets budget, stars and calibration { bestCost, design, seed, steps, optimiser } and
//   leaves every other part of the file byte-for-byte as it was. --all --check re-runs each level's stored seed and
//   steps and fails on a best cost more than 10% from calibration.bestCost: "Level N (id): best cost changed −P% ($X →
//   $Y). Recalibrate with `npm run optimize-level -- id --write`".
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { calibrate } from '../../../src/validation/calibrate';
import { optimiseLevel, OPTIMISER_VERSION } from '../../../src/validation/optimiser';
import { validateLevelFully } from '../../../src/validation/validate';
import { costOf, loaded, money, npmScript, rawFixture, runDesign, tempDir, topLevelBlocks, writeLevels, type Raw } from '../../support/validation';

type Calibrated = { budget: number; stars: { two: number; three: number } };
interface LevelReport {
  status: 'pass' | 'warn' | 'fail';
  checks: { name: string; status: 'pass' | 'warn' | 'fail' | 'info'; code: string | null; message: string }[];
}
const cal = (c: number, d: number | undefined) => calibrate(c, d) as Calibrated;
const fully = (raw: unknown, index = 1) => validateLevelFully(raw, { index }) as LevelReport;
/** The calibration, worked out here from the criteria's formula. */
function expected(c: number, d: number): Calibrated {
  const f = 1.5 - (0.2 * (d - 1)) / 9;
  const budget = Math.ceil((c * f) / 50 - 1e-9) * 50;
  const three = Math.max(c, Math.floor((c * 1.05) / 10 + 1e-9) * 10);
  return { budget, stars: { two: Math.round((three + budget) / 2 / 10) * 10, three } };
}
const bestOf = (raw: Raw, steps: number) => {
  const r = optimiseLevel(loaded(raw).level, { seed: 1, steps }) as { best: { design: Design; cost: number } | null };
  expect(r.best, 'fixture check: the optimiser finds a checked design').not.toBeNull();
  return r.best!;
};

// ---- AC-M10-11 ----

describe('AC-M10-11: calibration', () => {
  it('AC-M10-11: the criteria’s example: best cost $1,821 at difficulty 1 gives $2,750, ★★ $2,330, ★★★ $1,910', () => {
    expect(cal(1821, 1)).toEqual({ budget: 2750, stars: { two: 2330, three: 1910 } });
  });

  it('AC-M10-11: f runs from 1.5 at difficulty 1 to 1.3 at 10; the budget rounds up to $50, ★★★ down to $10 (never below the cost), ★★ to $10', () => {
    for (const [c, d] of [
      [1821, 10],
      [1234, 5],
      [5142, 3],
      [800, 1],
      [2049, 7],
    ]) expect(cal(c, d), `$${c}, difficulty ${d}`).toEqual(expected(c, d));
    expect(cal(1000, 10).budget, '1.3 at difficulty 10').toBe(1300);
    expect(cal(1000, 1).budget, '1.5 at difficulty 1').toBe(1500);
    expect(cal(9, 1).stars.three, '★★★ never below the best cost').toBe(9);
  });

  it('AC-M10-11: without a difficulty, calibrating fails with the exact message', () => {
    expect(() => cal(1821, undefined)).toThrow('difficulty: needed to calibrate the budget (1 easiest to 10 hardest)');
  });

  it('AC-M10-11: without --write the tool prints what it would set, and writes nothing', () => {
    const raw = rawFixture('fx-medium');
    const dir = writeLevels(tempDir(), { 'fx-medium.json': raw });
    const before = fs.readFileSync(path.join(dir, 'fx-medium.json'), 'utf8');
    const r = npmScript('optimize-level', ['fx-medium', '--dir', dir, '--steps', '30']);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const best = bestOf(raw, 30);
    const want = cal(best.cost, raw.difficulty as number);
    const stars = raw.stars as { two: number; three: number };
    expect(r.stdout).toContain(
      `Would set: budget ${money(raw.budget as number)} → ${money(want.budget)}; ★★ ${money(stars.two)} → ${money(want.stars.two)}; ★★★ ${money(stars.three)} → ${money(want.stars.three)}.`,
    );
    expect(fs.readFileSync(path.join(dir, 'fx-medium.json'), 'utf8'), 'nothing written').toBe(before);
  }, 120_000);

  // Decision 3: --write stores the optimiser's design in `calibration` and keeps the hand-built reference.
  it('AC-M10-11: --write sets budget, stars and calibration, and leaves the rest of the file byte for byte', () => {
    const raw = rawFixture('fx-medium');
    const dir = writeLevels(tempDir(), { 'fx-medium.json': raw });
    const file = path.join(dir, 'fx-medium.json');
    const before = fs.readFileSync(file, 'utf8');
    const r = npmScript('optimize-level', ['fx-medium', '--dir', dir, '--steps', '30', '--write']);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const after = fs.readFileSync(file, 'utf8');
    const written = JSON.parse(after) as Raw & { calibration: { bestCost: number; design: Design; seed: number; steps: number; optimiser: number } };
    const best = bestOf(raw, 30);
    const want = cal(best.cost, raw.difficulty as number);
    expect([written.budget, written.stars]).toEqual([want.budget, want.stars]);
    expect(written.calibration).toEqual({ bestCost: best.cost, design: JSON.parse(JSON.stringify(best.design)), seed: 1, steps: 30, optimiser: OPTIMISER_VERSION });
    expect(written.reference, 'the reference is kept').toEqual(raw.reference);

    const changed = new Set(['budget', 'stars', 'calibration']);
    const rest = (text: string) => topLevelBlocks(text).filter((b) => !changed.has(b.key));
    expect(rest(after), 'every other part, in order, byte for byte').toEqual(rest(before));
  }, 120_000);

  it('AC-M10-11: the tool won’t calibrate a level without a difficulty', () => {
    const raw = rawFixture('fx-medium');
    delete raw.difficulty;
    const dir = writeLevels(tempDir(), { 'fx-medium.json': raw });
    const before = fs.readFileSync(path.join(dir, 'fx-medium.json'), 'utf8');
    const r = npmScript('optimize-level', ['fx-medium', '--dir', dir, '--steps', '10', '--write']);
    expect(r.stdout + r.stderr).toContain('difficulty: needed to calibrate the budget (1 easiest to 10 hardest)');
    expect(r.status).not.toBe(0);
    expect(fs.readFileSync(path.join(dir, 'fx-medium.json'), 'utf8')).toBe(before);
  }, 60_000);
});

// ---- AC-M10-12 ----

describe('AC-M10-12: drift', () => {
  const withCalibration = (c: Partial<{ bestCost: number; design: unknown; seed: number; steps: number; optimiser: number }>) => {
    const raw = rawFixture('fx-medium');
    raw.calibration = { bestCost: 1821, design: raw.reference, seed: 1, steps: 30, optimiser: OPTIMISER_VERSION, ...c };
    return raw;
  };
  const drift = (r: LevelReport) => r.checks.filter((c) => c.code === 'calibration-drift' || c.code === 'calibration-invalid');

  it('AC-M10-12: (fixture check) fx-medium’s reference costs $1,821; stored as the calibration at that cost, the quick check passes', () => {
    const { level, reference } = loaded(rawFixture('fx-medium'));
    expect(costOf(level, reference!)).toBe(1821);
    const r = fully(withCalibration({}));
    expect(drift(r).filter((c) => c.status === 'fail')).toEqual([]);
    expect(r.status).not.toBe('fail');
  });

  it('AC-M10-12: a stored cost more than 10% from today’s is reported, with how to recalibrate', () => {
    const r = fully(withCalibration({ bestCost: 1000 }), 1);
    const [d] = drift(r);
    expect(d?.status).toBe('fail');
    expect(d.message).toContain('Level 1 (fx-medium): the stored best design now costs $1,821, 82% more than its recorded $1,000. Recalibrate with `npm run optimize-level -- fx-medium --write`');
    expect(fully(withCalibration({ bestCost: 1700 })).checks.some((c) => c.code === 'calibration-drift' && c.status === 'fail'), 'within 10%: fine').toBe(false);
  });

  it('AC-M10-12: a stored design that no longer passes is calibration-drift, with the run’s banner', () => {
    const gap = rawFixture('ref-fails').reference as { members: { id: string }[] };
    const { level } = loaded(rawFixture('fx-medium'));
    const run = runDesign(level, loaded({ ...rawFixture('fx-medium'), reference: gap }).reference!);
    expect(run.result.outcome, 'fixture check: the stored design loses').toBe('lose');
    const r = fully(withCalibration({ design: gap, bestCost: 1621 }));
    const c = r.checks.find((x) => x.code === 'calibration-drift')!;
    expect(c.status).toBe('fail');
    expect(c.message).toContain(run.banner!);
  });

  it('AC-M10-12: a calibration stored by an older OPTIMISER_VERSION is only a warning', () => {
    const r = fully(withCalibration({ optimiser: OPTIMISER_VERSION - 1 }));
    expect(r.status).toBe('warn');
    expect(r.checks.some((c) => c.status === 'warn')).toBe(true);
    expect(r.checks.some((c) => c.status === 'fail')).toBe(false);
  });

  it('AC-M10-12: optimize-level --all --check re-runs the stored seed and steps, and fails when the best cost moved more than 10%', () => {
    const steps = 10;
    const best = bestOf(rawFixture('fx-medium'), steps);
    const at = (bestCost: number) => {
      const raw = withCalibration({ bestCost, design: best.design, steps });
      raw.id = 'fx-drift';
      return writeLevels(tempDir(), { 'fx-drift.json': raw });
    };
    const ok = npmScript('optimize-level', ['--all', '--check', '--dir', at(best.cost)]);
    expect(ok.status, `within 10%: ${ok.stdout}${ok.stderr}`).toBe(0);

    const stored = 3000;
    const off = npmScript('optimize-level', ['--all', '--check', '--dir', at(stored)]);
    expect(off.status, 'more than 10% off').not.toBe(0);
    const pct = Math.round((Math.abs(best.cost - stored) / stored) * 100);
    const sign = best.cost < stored ? '−' : '+';
    expect(off.stdout + off.stderr).toContain(`Level 1 (fx-drift): best cost changed ${sign}${pct}% (${money(stored)} → ${money(best.cost)}). Recalibrate with \`npm run optimize-level -- fx-drift --write\``);
  }, 120_000);
});
