// M16a acceptance: the optimiser can choose the piers (AC-M16-03).
//
// Contract (docs/acceptance/M16-pier-placement.md, Conventions "Optimiser" and "optimize-level"):
//   src/validation/optimiser.ts OptimiserOptions gains
//     piers?: string[]     the design buys exactly these slots (overrides `pier`). Starts: the template layouts for the set,
//                          the reference and known designs that buy exactly that set, and the mirror-image start (the best
//                          design of the run for the mirror set, mirrored, added as a known start in a second run); the
//                          result is the cheaper of the two runs. Same level, set, seed and steps: same result.
//     pier?: 'with' | 'without' | 'free' | 'choose'
//                          'choose' tries the empty set and every set of 1 or 2 slots whose prices add up to no more than
//                          the budget, in order of size and then of the slots' order in `pierSlots`, each as `piers: set`
//                          with the same seed and steps; returns the cheapest, a tie to the set tried first.
//   OptimiserResult gains sets?: { piers: string[]; cost: number | null }[] (every set tried, in order).
//   OPTIMISER_VERSION stays 1.
//   tools/optimize-level.ts: --pier with|without|free|choose and --piers P2,P5. Errors on stderr, exit 2, word for word:
//     --pier must be with, without, free or choose (got "x")
//     --piers: unknown pier slot "P9"
//     --piers and --pier can't be used together
//   --write on a level with two or more pier slots calibrates with `choose` and stores the set in calibration.design.piers
//   (other levels: as before). With `choose`, one line per set comes before the summary: "  piers P2: $6,212",
//   "  piers P1, P2: no checked design within the budget", and "  piers none: $…" for the empty set.
// The fixture is tests/fixtures/m16/levels/small-two-piers.json (First crossing with steel, two mirror-image slots, $300 each),
// run with 5 steps; the real rivers are far too slow for a test (their sets are probed in tests/fixtures/m16/probed-runs.json).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { OPTIMISER_VERSION, optimiseLevel, type OptimiserOptions, type OptimiserResult } from '../../../src/validation/optimiser';
import { checkReference, costOf } from '../../../src/validation/robustness';
import { npmScript, tempDir, writeLevels, type Raw } from '../../support/validation';
import { mirrorDesign, smallRaw } from './support/m16';

type Sets = { piers: string[]; cost: number | null }[];
type ChooseOptions = OptimiserOptions & { piers?: string[]; pier?: 'with' | 'without' | 'free' | 'choose' };
const STEPS = 5;
// Runs are deterministic, so one run serves every test that asks for it (keeps the file quick).
const memo = new Map<string, OptimiserResult & { sets?: Sets }>();
const run = (level: LevelSpec, o: ChooseOptions): OptimiserResult & { sets?: Sets } => {
  const key = JSON.stringify([level.id, level.pierSlots, o]);
  if (!memo.has(key)) memo.set(key, optimiseLevel(level, { seed: 1, steps: STEPS, ...o } as OptimiserOptions) as OptimiserResult & { sets?: Sets });
  return memo.get(key)!;
};
const small = () => loadLevel(smallRaw()) as LevelSpec;
const piersOf = (r: OptimiserResult) => r.best?.design.piers ?? [];
const T = 120_000;

describe('AC-M16-03: piers: [...] buys exactly that set', () => {
  it('AC-M16-03: (fixture check) the small level is valid, has two mirror-image slots and a budget room for both', () => {
    expect(validateLevel(smallRaw())).toEqual([]);
    const l = small();
    expect(l.pierSlots!.map((s) => [s.id, s.x, s.y, s.cost])).toEqual([['P1', 3, -2, 300], ['P2', 5, -2, 300]]);
    expect(l.mirrorAxisX).toBe(4);
    expect(OPTIMISER_VERSION).toBe(1);
  });

  it('AC-M16-03: piers: [P2] buys only P2, and piers: [] buys none', () => {
    const l = small();
    const p2 = run(l, { piers: ['P2'] });
    expect(p2.best, 'fixture check: a checked design exists with P2').not.toBeNull();
    expect(piersOf(p2)).toEqual(['P2']);
    const none = run(l, { piers: [] });
    expect(none.best, 'fixture check: a checked design exists with no pier').not.toBeNull();
    expect(piersOf(none)).toEqual([]);
  }, T);

  it('AC-M16-03: piers overrides pier, and the result is the same twice with the same inputs', () => {
    const l = small();
    const a = run(l, { piers: ['P2'], pier: 'without' });
    const b = run(l, { piers: ['P2'] });
    expect(piersOf(a)).toEqual(['P2']);
    expect(a.best).not.toBeNull();
    expect(JSON.stringify(b.best)).toBe(JSON.stringify(a.best));
  }, T);

  it('AC-M16-03: the mirror-image start: the result for P2 is never dearer than the mirror of P1\'s result, when that passes the margin', () => {
    const l = small();
    const p1 = run(l, { piers: ['P1'] });
    expect(p1.best, 'fixture check: a checked design exists with P1').not.toBeNull();
    const mirrored = mirrorDesign(l, p1.best!.design, l.mirrorAxisX!);
    expect(mirrored.piers, 'fixture check: the mirror image buys P2').toEqual(['P2']);
    const rep = checkReference(l, mirrored);
    expect(rep.passes && rep.robust, 'fixture check: the mirror image passes the full margin on this level').toBe(true);
    const p2 = run(l, { piers: ['P2'] });
    expect(p2.best!.cost).toBeLessThanOrEqual(costOf(l, mirrored) + 1e-6);
  }, T);
});

describe('AC-M16-03: pier: "choose"', () => {
  it('AC-M16-03: tries the sets in order (none, P1, P2, P1+P2), reports each in `sets`, and returns the cheapest, a tie to the set tried first', () => {
    const l = small();
    const r = run(l, { pier: 'choose' });
    expect(r.sets, 'OptimiserResult.sets').toBeDefined();
    expect(r.sets!.map((s) => s.piers)).toEqual([[], ['P1'], ['P2'], ['P1', 'P2']]);
    const costs = r.sets!.map((s) => s.cost).filter((c): c is number => c !== null);
    expect(costs.length, 'fixture check: some set finds a design').toBeGreaterThan(0);
    const cheapest = Math.min(...costs);
    expect(r.best!.cost).toBe(cheapest);
    const first = r.sets!.find((s) => s.cost === cheapest)!;
    expect(piersOf(r), 'a tie goes to the set tried first').toEqual(first.piers);
    // Each set's cost is what piers: set gives with the same seed and steps (checked for the first two, to keep the test quick).
    for (const s of r.sets!.slice(0, 2)) expect(run(l, { piers: s.piers }).best?.cost ?? null, `set ${s.piers.join('+') || 'none'}`).toBe(s.cost);
  }, T);

  it('AC-M16-03: skips a set whose piers alone cost more than the budget', () => {
    const raw = smallRaw() as Raw & { pierSlots: Record<string, unknown>[]; budget: number };
    raw.pierSlots[0].cost = raw.budget + 1000;
    expect(validateLevel(raw), 'fixture check').toEqual([]);
    const r = run(loadLevel(raw) as LevelSpec, { pier: 'choose' });
    expect(r.sets!.filter((s) => !s.piers.includes('P1')).map((s) => s.piers), 'the affordable sets, in order').toEqual([[], ['P2']]);
    expect(r.sets!.filter((s) => s.piers.includes('P1')).every((s) => s.cost === null), 'a set with the dear pier has no design').toBe(true);
    expect(piersOf(r)).not.toContain('P1');
    expect(r.best, 'fixture check: the affordable sets find a design').not.toBeNull();
  }, T);
});

describe('AC-M16-03: optimize-level', () => {
  const dirWith = (raw: Raw = smallRaw() as Raw) => {
    const dir = tempDir('m16-');
    writeLevels(dir, { 'small-two-piers.json': raw });
    return dir;
  };

  it('AC-M16-03: the three usage errors, word for word, exit code 2', () => {
    const dir = dirWith();
    const bad = npmScript('optimize-level', ['small-two-piers', '--dir', dir, '--pier', 'x'], 60_000);
    expect(bad.status).toBe(2);
    expect(bad.stderr).toContain('--pier must be with, without, free or choose (got "x")');
    const unknown = npmScript('optimize-level', ['small-two-piers', '--dir', dir, '--piers', 'P9', '--steps', '1'], 60_000);
    expect(unknown.status).toBe(2);
    expect(unknown.stderr).toContain('--piers: unknown pier slot "P9"');
    const both = npmScript('optimize-level', ['small-two-piers', '--dir', dir, '--piers', 'P1', '--pier', 'with', '--steps', '1'], 60_000);
    expect(both.status).toBe(2);
    expect(both.stderr).toContain("--piers and --pier can't be used together");
  }, T);

  it('AC-M16-03: --write on a level with two slots calibrates with choose and stores the chosen set in calibration.design.piers', () => {
    const dir = dirWith();
    const r = npmScript('optimize-level', ['small-two-piers', '--dir', dir, '--steps', String(STEPS), '--write'], 120_000);
    expect(r.status, r.stderr + r.stdout).toBe(0);
    const costs = r.stdout.split('\n').filter((l) => l.startsWith('  piers ')).map((l) => ({ set: l.slice(8, l.indexOf(':')), cost: l.includes('$') ? Number(l.slice(l.indexOf('$') + 1).replace(/,/g, '')) : null }));
    expect(r.stdout.split('\n').filter((l) => l.startsWith('  piers ')).map((l) => l.replace(/:.*$/, '')), r.stdout).toEqual(['  piers none', '  piers P1', '  piers P2', '  piers P1, P2']);
    for (const l of r.stdout.split('\n').filter((x) => x.startsWith('  piers '))) expect(l).toMatch(/: (\$[\d,]+|no checked design within the budget)$/);
    const lines = r.stdout.split('\n');
    expect(lines.findIndex((l) => l.includes('best checked design costs')), 'the set lines come before the summary').toBeGreaterThan(lines.lastIndexOf(lines.filter((x) => x.startsWith('  piers ')).pop()!));
    const stored = JSON.parse(fs.readFileSync(path.join(dir, 'small-two-piers.json'), 'utf8')) as { calibration: { bestCost: number; design: { piers?: string[] } } };
    const best = Math.min(...costs.map((c) => c.cost ?? Infinity));
    expect(stored.calibration.bestCost).toBe(best);
    const winner = costs.find((c) => c.cost === best)!.set; // 'none', 'P1', 'P2' or 'P1, P2'
    expect((stored.calibration.design.piers ?? []).join(', ') || 'none').toBe(winner);
    const check = npmScript('optimize-level', ['--all', '--check', '--dir', dir], 120_000);
    expect(check.status, check.stderr + check.stdout).toBe(0);
    expect(check.stdout).toMatch(/best cost \$[\d,]+, within 10% of the recorded \$[\d,]+/);
  }, 300_000);

  it('AC-M16-03: on a level with one slot, --write behaves as before: no set lines', () => {
    const raw = smallRaw() as Raw & { pierSlots: unknown[] };
    raw.pierSlots = raw.pierSlots.slice(0, 1);
    const dir = dirWith(raw);
    const r = npmScript('optimize-level', ['small-two-piers', '--dir', dir, '--steps', String(STEPS), '--write'], 120_000);
    expect(r.status, r.stderr + r.stdout).toBe(0);
    expect(r.stdout).toContain('best checked design costs');
    expect(r.stdout.split('\n').filter((l) => l.startsWith('  piers '))).toEqual([]);
    expect(r.stdout).toContain('Wrote budget, stars and calibration');
  }, T);
});
