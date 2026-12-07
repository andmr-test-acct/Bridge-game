// M10 acceptance: the optimiser finds a cheaper design it has checked (AC-M10-09), it's reproducible (AC-M10-10),
// restricted runs (AC-M10-16), and the suite's time limits (AC-M10-21).
//
// Contract (docs/acceptance/M10-validation.md, Conventions), src/validation/optimiser.ts (DOM-free):
//   OPTIMISER_VERSION: number
//   optimiseLevel(level: LevelSpec, opts?: { seed?: number (default 1); steps?: number (default 2000);
//                 start?: 'reference' | 'mesh'; materials?: MaterialId[]; pier?: 'with' | 'without' | 'free';
//                 rockAnchors?: boolean; timeLimit?: number (s, default 300) }): OptimiserResult
//     OptimiserResult = { best: { design: Design; cost: number } | null;   // the cheapest design that passed the full
//                                                                         // margin (AC-M10-06, 07); null if none
//                         seed: number; steps: number; stepsRun: number; stoppedByTimeLimit: boolean }
//     The seed and steps fix the result exactly (decision 6); the time limit is only a safety stop.
// The tool: npm run optimize-level -- <level-id | --all> [--dir <folder>] [--seed n] [--steps n] [--start …]
//   [--materials a,b] [--pier with|without|free] [--rock-anchors] [--time-limit s] [--write] [--check].
//   Hitting the time limit prints "Stopped by the time limit after N of M steps: this result can't be reproduced.
//   Re-run with --steps N to reproduce it." and doesn't write. A restricted run never writes; with no checked design
//   it prints "no checked design found within the budget" and exits with 3.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { validateLevel } from '../../../src/core/level-schema';
import { analyseDesign } from '../../../src/physics/static/analyse';
import { optimiseLevel } from '../../../src/validation/optimiser';
import { REPO_ROOT } from '../../support/repo';
import { costOf, failingTrials, fixturePath, heavier, loaded, npmScript, rawFixture, runDesign, survives, tempDir, type Raw, type ValidationFixture } from '../../support/validation';

interface OptimiserResult {
  best: { design: Design; cost: number } | null;
  seed: number;
  steps: number;
  stepsRun: number;
  stoppedByTimeLimit: boolean;
}
const optimise = (level: LevelSpec, opts: Record<string, unknown>) => optimiseLevel(level, opts) as OptimiserResult;
function timed<T>(fn: () => T): { value: T; ms: number } {
  const t0 = performance.now();
  const value = fn();
  return { value, ms: performance.now() - t0 };
}
/** A folder holding a copy of a fixture file, for the command-line tool. */
const copyOf = (name: ValidationFixture) => {
  const dir = tempDir();
  fs.copyFileSync(fixturePath(name), path.join(dir, `${name}.json`));
  return { dir, text: () => fs.readFileSync(path.join(dir, `${name}.json`), 'utf8') };
};

/** The design passes AC-M10-06 and 07, is under the budget and follows AC-M8-12's rules. */
function expectChecked(raw: Raw, level: LevelSpec, best: { design: Design; cost: number }) {
  expect(best.cost, 'its cost is what it costs').toBe(costOf(level, best.design));
  expect(best.cost, 'under the budget').toBeLessThanOrEqual(level.budget);
  expect(survives(runDesign(level, best.design)), 'it passes (AC-M10-06)').toBe(true);
  expect(failingTrials(level, best.design), 'it survives the margin (AC-M10-07)').toEqual([]);
  expect(validateLevel({ ...raw, reference: best.design }), 'it follows the reference rules (AC-M8-12)').toEqual([]);
}

// ---- AC-M10-09 ----

describe('AC-M10-09: the optimiser finds a cheaper design it has checked', () => {
  it('AC-M10-09: fx-easy, --steps 300: a checked design at least 10% cheaper than its reference, in under 60 s', () => {
    const raw = rawFixture('fx-easy');
    const { level, reference } = loaded(raw);
    const refCost = costOf(level, reference!);
    expect(failingTrials(level, reference!), 'fixture check: the reference survives the margin').toEqual([]);
    expect(refCost, 'fixture check: within the budget').toBeLessThanOrEqual(level.budget);
    const { value: r, ms } = timed(() => optimise(level, { seed: 1, steps: 300 }));
    expect(ms, `${(ms / 1000).toFixed(1)} s`).toBeLessThan(60_000);
    expect(r.best, 'a checked design').not.toBeNull();
    expect(r.best!.cost, `${r.best!.cost} vs the reference's ${refCost}`).toBeLessThanOrEqual(0.9 * refCost);
    expectChecked(raw, level, r.best!);
  }, 90_000);

  it('AC-M10-09: fx-medium, --steps 300: a checked design at or under its reference’s cost, in under 60 s', () => {
    const raw = rawFixture('fx-medium');
    const { level, reference } = loaded(raw);
    expect(failingTrials(level, reference!), 'fixture check').toEqual([]);
    const { value: r, ms } = timed(() => optimise(level, { seed: 1, steps: 300 }));
    expect(ms, `${(ms / 1000).toFixed(1)} s`).toBeLessThan(60_000);
    expect(r.best).not.toBeNull();
    expect(r.best!.cost).toBeLessThanOrEqual(costOf(level, reference!));
    expectChecked(raw, level, r.best!);
  }, 90_000);

  // Revised 2026-11-29: the annealing can remove a member (not a road member on the road's path), with any joint left
  // with fewer than two members. fx-removable's extra steel member M16 (A1 to T2) carries real load, so the fully
  // stressed pass keeps it, but the design passes without it: only the remove-a-member move finds the cheaper design.
  it('AC-M10-09: fx-removable, --steps 300: a checked design without the loaded but unneeded member M16, cheaper than its reference, in under 60 s', () => {
    const raw = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/validation/fx-removable.json'), 'utf8')) as Raw;
    const { level, reference } = loaded(raw);
    const env = analyseDesign(level, reference!, { loadCase: 'envelope' });
    expect(env.members.M16.utilisation, 'fixture check: M16 carries real load, above 5%').toBeGreaterThan(0.05);
    for (const [id, m] of Object.entries(env.members)) expect(m.utilisation, `fixture check: the fully stressed pass removes nothing (${id})`).toBeGreaterThanOrEqual(0.05);
    expect(failingTrials(level, reference!), 'fixture check: the reference survives the margin').toEqual([]);
    const without: Design = { ...reference!, members: reference!.members.filter((m) => m.id !== 'M16') };
    expect(survives(runDesign(level, without)), 'fixture check: it passes without M16 (AC-M10-06)').toBe(true);
    expect(failingTrials(level, without), 'fixture check: and survives the margin without it (AC-M10-07)').toEqual([]);
    const refCost = costOf(level, reference!);
    expect(costOf(level, without), 'fixture check: cheaper without it').toBeLessThan(refCost);

    const { value: r, ms } = timed(() => optimise(level, { seed: 1, steps: 300 }));
    expect(ms, `${(ms / 1000).toFixed(1)} s`).toBeLessThan(60_000);
    expect(r.best, 'a checked design').not.toBeNull();
    expect(r.best!.cost, `${r.best!.cost} vs the reference's ${refCost}`).toBeLessThan(refCost);
    const kept = r.best!.design.members.filter((m) => m.id === 'M16' || [m.a, m.b].sort().join() === 'A1,T2');
    expect(kept, 'the best design lacks M16').toEqual([]);
    expectChecked(raw, level, r.best!);
  }, 90_000);

  it('AC-M10-09: starting from the mesh (--start mesh) gives a checked design, or none', () => {
    const raw = rawFixture('fx-medium');
    const { level } = loaded(raw);
    const r = optimise(level, { seed: 1, steps: 20, start: 'mesh' });
    expect([r.seed, r.steps, r.stepsRun, r.stoppedByTimeLimit], 'the run happened').toEqual([1, 20, 20, false]);
    if (r.best) expectChecked(raw, level, r.best);
  }, 60_000);
});

// ---- AC-M10-10 ----

describe('AC-M10-10: it’s reproducible', () => {
  it('AC-M10-10: the same level, seed and steps give byte-identical results; the default seed is 1', () => {
    const { level } = loaded(rawFixture('fx-easy'));
    const a = optimise(level, { seed: 1, steps: 30 });
    const b = optimise(level, { steps: 30 });
    expect(b.seed, 'the default seed').toBe(1);
    expect(a.best, 'fixture check: a result').not.toBeNull();
    expect(JSON.stringify(b.best)).toBe(JSON.stringify(a.best));
    expect([a.stepsRun, a.stoppedByTimeLimit]).toEqual([30, false]);
  }, 90_000);

  it('AC-M10-10: hitting --time-limit prints how to reproduce it, and doesn’t --write', () => {
    const { dir, text } = copyOf('fx-easy');
    const before = text();
    const r = npmScript('optimize-level', ['fx-easy', '--dir', dir, '--steps', '2000', '--time-limit', '0.001', '--write']);
    const m = /Stopped by the time limit after (\d+) of 2000 steps: this result can't be reproduced\. Re-run with --steps (\d+) to reproduce it\./.exec(r.stdout + r.stderr);
    expect(m, `the message, in: ${r.stdout}${r.stderr}`).not.toBeNull();
    expect(m![2]).toBe(m![1]);
    expect(Number(m![1])).toBeLessThan(2000);
    expect(text(), 'nothing written').toBe(before);
  }, 60_000);
});

// ---- AC-M10-16 ----

describe('AC-M10-16: restricted runs', () => {
  it('AC-M10-16: --materials limits the design’s materials', () => {
    const raw = rawFixture('fx-easy');
    const { level } = loaded(raw);
    const r = optimise(level, { seed: 1, steps: 30, materials: ['road', 'wood'] });
    expect(r.best, 'fixture check: wood is enough here').not.toBeNull();
    for (const m of r.best!.design.members) expect(['road', 'wood'], m.id).toContain(m.material);
    expectChecked(raw, level, r.best!);
  }, 60_000);

  // Revised 2026-12-01 (user's agreement): this used River crossing, where --pier without took 20 to 55 s and
  // found no checked design, so the pier check never ran. It now uses fx-easy plus one mid-span pier slot.
  it('AC-M10-16: with --pier without, the result buys no pier (and with --pier with, it does)', () => {
    const raw = rawFixture('fx-easy');
    raw.pierSlots = [{ id: 'P1', x: 4, y: -2, bottomY: -6, cost: 300 }];
    expect(validateLevel(raw), 'fixture check: the level is valid').toEqual([]);
    const { level } = loaded(raw);
    const without = optimise(level, { seed: 1, steps: 5, pier: 'without' });
    expect(without.stepsRun, 'the run happened').toBeGreaterThan(0);
    expect(without.best, 'fixture check: a checked design exists without the pier').not.toBeNull();
    expect(without.best!.design.piers ?? []).toEqual([]);
    expectChecked(raw, level, without.best!);
    // For "with", the reference must buy the pier too (the optimiser starts from a reference that fits the option).
    const ref = raw.reference as Design;
    const rawWith: Raw = { ...raw, reference: { ...ref, piers: ['P1'], members: [...ref.members, { id: 'M18', a: 'P1', b: 'J2', material: 'steel' }] } };
    expect(validateLevel(rawWith), 'fixture check: the level with a pier in its reference is valid').toEqual([]);
    const withPier = optimise(loaded(rawWith).level, { seed: 1, steps: 5, pier: 'with' });
    expect(withPier.best, 'fixture check: a checked design exists with the pier').not.toBeNull();
    expect(withPier.best!.design.piers, 'the option bites: with buys the pier').toEqual(['P1']);
  }, 30_000);

  it('AC-M10-16: --rock-anchors turns every soil anchor into a rock anchor', () => {
    const raw = rawFixture('fragile');
    const { level, reference } = loaded(raw);
    const rock = { ...level, anchors: level.anchors.map((a) => ({ ...a, type: 'rock' as const, capacity: undefined })) };
    expect(survives(runDesign(rock, reference!, heavier(rock))), 'fixture check: on rock, the heavier trial survives').toBe(true);
    const r = optimise(level, { seed: 1, steps: 20, rockAnchors: true });
    expect(r.best, 'a checked design on rock anchors, though the soil reference isn’t robust').not.toBeNull();
  }, 60_000);

  it('AC-M10-16: a restricted run never writes; with no checked design it says so and exits with 3', () => {
    const { dir, text } = copyOf('fx-easy');
    const before = text();
    const ok = npmScript('optimize-level', ['fx-easy', '--dir', dir, '--steps', '20', '--materials', 'road,wood', '--write']);
    expect(ok.status, ok.stdout + ok.stderr).toBe(0);
    expect(text(), 'a restricted run doesn’t write').toBe(before);
    const none = npmScript('optimize-level', ['fx-easy', '--dir', dir, '--steps', '10', '--materials', 'wood']);
    expect(none.stdout + none.stderr).toContain('no checked design found within the budget');
    expect(none.status).toBe(3);
    expect(text()).toBe(before);
  }, 90_000);
});

// ---- AC-M10-21 ----

describe('AC-M10-21: time limits for the test suite', () => {
  it('AC-M10-21: every optimiser run in the M10 tests is capped at 300 steps, and none runs the full calibration check on the bundled levels', () => {
    // calibrate-check exists (AC-M10-15) and isn't part of the test suite.
    const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8')) as { scripts: Record<string, string> };
    expect(pkg.scripts['calibrate-check'], 'the calibrate-check script').toBeDefined();
    for (const name of ['test', 'test:acceptance', 'acceptance:logic', 'test:all']) expect(pkg.scripts[name] ?? '', name).not.toContain('calibrate');
    const dir = path.join(REPO_ROOT, 'tests/acceptance/m10');
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.ts'))) {
      const text = fs.readFileSync(path.join(dir, f), 'utf8');
      for (const m of text.matchAll(/steps:\s*(\d+)/g)) expect(Number(m[1]), `${f}: steps ${m[1]}`).toBeLessThanOrEqual(300);
      for (const m of text.matchAll(/npmScript\('optimize-level', \[([^\]]*)\]/g)) {
        const steps = /'--steps', '(\d+)'/.exec(m[1]);
        // A larger count is only allowed when the 1 ms time-limit probe stops it at once (AC-M10-10).
        if (steps && Number(steps[1]) > 300) expect(m[1], `${f}: steps ${steps[1]}`).toContain("'--time-limit', '0.001'");
      }
      expect(text, `${f}: no calibrate-check`).not.toMatch(/npmScript\('calibrate-check'/);
      for (const m of text.matchAll(/npmScript\('optimize-level', \[([^\]]*)\]/g)) {
        if (m[1].includes("'--all'")) expect(m[1], `${f}: --all only on a fixture folder`).toContain("'--dir'");
      }
    }
  });
});
