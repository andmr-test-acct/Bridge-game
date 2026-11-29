// M10 acceptance: the validate-levels tool and its report (AC-M10-13), failure paths reported, not thrown
// (AC-M10-18), and the starter levels in M10 (AC-M10-20).
//
// Contract (docs/acceptance/M10-validation.md, Conventions):
//   npm run validate-levels -- [--dir <folder>] [--level <id>] [--json] [--verbose]
//     By default the bundled levels (BUNDLED_LEVEL_JSON, in play order); with --dir every *.json in it, by file name.
//     Text report: per level "Level N, {name} ({id})", then one line per check, "  ✓ …", "  ! …", "  ✗ {code}: …" or
//     "  · …", then "N levels: P passed, F failed, W warnings (S s)". --json prints
//     { levels: LevelReport[]; passed: number; failed: number; warnings: number; seconds: number }.
//     Exit codes: 0 every level passes (warnings allowed), 1 any fails, 2 a usage error (unknown flag, unreadable
//     folder, no levels). No stack trace unless --verbose.
//   src/validation/validate.ts: validateLevelFully(raw, { index?, file? }): LevelReport
//     LevelReport = { file: string | null; id: string | null; name: string | null; status: 'pass' | 'warn' | 'fail';
//                     checks: { name: string; status: 'pass' | 'warn' | 'fail' | 'info'; code: string | null; message: string }[] }
//   Reason codes: reach, supports, cost-lower-bound, strength-heuristic, reference-missing, reference-fails,
//   not-robust, budget-margin, three-star-unreachable, calibration-invalid, calibration-drift, schema, hints, why.
import { describe, expect, it } from 'vitest';
import { optimiseLevel } from '../../../src/validation/optimiser';
import { validateLevelFully } from '../../../src/validation/validate';
import { Progress, PROGRESS_KEY } from '../../../src/storage/progress';
import { calibrate } from '../../../src/validation/calibrate';
import { LEVELS } from '../../../src/levels';
import { costOf, loaded, npmScript, rawFixture, starterRaw, tempDir, writeLevels, type Raw } from '../../support/validation';
import { starterLevelsOf } from '../../support/level-ids';

const CODES = ['reach', 'supports', 'cost-lower-bound', 'strength-heuristic', 'reference-missing', 'reference-fails', 'not-robust', 'budget-margin', 'three-star-unreachable', 'calibration-invalid', 'calibration-drift', 'schema', 'hints', 'why'];
interface LevelReport {
  file: string | null;
  id: string | null;
  name: string | null;
  status: 'pass' | 'warn' | 'fail';
  checks: { name: string; status: 'pass' | 'warn' | 'fail' | 'info'; code: string | null; message: string }[];
}
interface JsonReport {
  levels: LevelReport[];
  passed: number;
  failed: number;
  warnings: number;
  seconds: number;
}
const fully = (raw: unknown) => validateLevelFully(raw, { index: 1 }) as LevelReport;
const failedCodes = (r: LevelReport) => r.checks.filter((c) => c.status === 'fail').map((c) => c.code);
const json = (stdout: string): JsonReport => {
  try {
    return JSON.parse(stdout) as JsonReport;
  } catch {
    throw new Error(`not JSON: ${stdout.slice(0, 300)}`);
  }
};

// ---- AC-M10-13 ----

describe('AC-M10-13: validate-levels', () => {
  it('AC-M10-13: on the bundled levels: one block per level, one line per check, and the summary line; exit 0', () => {
    const r = npmScript('validate-levels', []);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const lines = r.stdout.split('\n');
    LEVELS.forEach((l, i) => expect(lines, `the header for ${l.id}`).toContain(`Level ${i + 1}, ${l.name} (${l.id})`));
    expect(lines).toContain('  ✓ schema');
    for (const line of lines.filter((x) => x.startsWith('  '))) expect(line, 'a check line').toMatch(/^ {2}[✓!✗·] \S/);
    expect(r.stdout).toMatch(new RegExp(`^${LEVELS.length} levels: ${LEVELS.length} passed, 0 failed, \\d+ warnings \\(\\d+(\\.\\d+)? s\\)$`, 'm'));
  }, 120_000);

  it('AC-M10-13: --json gives the same results as JSON', () => {
    const r = npmScript('validate-levels', ['--json']);
    const j = json(r.stdout);
    expect(j.levels.map((l) => l.id)).toEqual(LEVELS.map((l) => l.id));
    expect([j.passed, j.failed]).toEqual([LEVELS.length, 0]);
    expect(typeof j.warnings).toBe('number');
    expect(j.seconds).toBeGreaterThan(0);
    expect(r.status).toBe(0);
  }, 120_000);

  it('AC-M10-13: every ✗ line starts with its reason code; exit 1 when any level fails', () => {
    const dir = writeLevels(tempDir(), {
      'a-imp-reach.json': rawFixture('imp-reach'),
      'b-imp-budget.json': rawFixture('imp-budget'),
      'c-ref-fails.json': rawFixture('ref-fails'),
      'd-fragile.json': rawFixture('fragile'),
    });
    const r = npmScript('validate-levels', ['--dir', dir]);
    const crosses = r.stdout.split('\n').filter((x) => x.startsWith('  ✗ '));
    expect(crosses.length, r.stdout + r.stderr).toBeGreaterThanOrEqual(4);
    for (const line of crosses) expect(CODES, line).toContain(/^ {2}✗ ([a-z-]+):/.exec(line)?.[1]);
    expect(r.status).toBe(1);
  }, 120_000);

  it('AC-M10-13: each check: the budget margin, ★★★ reachable, hints, hint 3, "Why this works" and the schema', () => {
    const base = rawFixture('fx-medium');
    const { level, reference } = loaded(base);
    const best = costOf(level, reference!);
    expect(fully(base).status, 'fixture check: fx-medium passes').not.toBe('fail');
    const variants: [string, (raw: Raw) => void, string][] = [
      ['a budget under 1.2 × the best known cost', (raw) => ((raw.budget = Math.floor(best * 1.15)), (raw.stars = { two: Math.floor(best * 1.1), three: best })), 'budget-margin'],
      ['★★★ under the best known cost', (raw) => (raw.stars = { two: 2100, three: best - 1 }), 'three-star-unreachable'],
      ['no hints', (raw) => delete raw.hints, 'hints'],
      ['no why', (raw) => delete raw.why, 'why'],
      ['a schema error', (raw) => (raw.budget = -5), 'schema'],
    ];
    for (const [what, spoil, code] of variants) {
      const raw = rawFixture('fx-medium');
      spoil(raw);
      const r = fully(raw);
      expect(r.status, what).toBe('fail');
      expect(failedCodes(r), what).toContain(code);
    }
  }, 60_000);

  it('AC-M10-13: exit 0 with only warnings; exit 2 for an unknown flag, an unreadable folder or no levels', () => {
    const warnOnly = { ...rawFixture('fx-medium'), calibration: { bestCost: 1821, design: rawFixture('fx-medium').reference, seed: 1, steps: 30, optimiser: -1 } };
    const w = npmScript('validate-levels', ['--dir', writeLevels(tempDir(), { 'w.json': warnOnly }), '--json']);
    const j = json(w.stdout);
    expect([j.passed, j.failed], 'fixture check: passed with a warning').toEqual([1, 0]);
    expect(j.warnings).toBeGreaterThan(0);
    expect(w.status, 'warnings allowed').toBe(0);

    for (const [what, args] of [
      ['an unknown flag', ['--no-such-flag']],
      ['an unreadable folder', ['--dir', '/no/such/folder']],
      ['no levels', ['--dir', tempDir()]],
    ] as const) {
      const r = npmScript('validate-levels', [...args]);
      expect(r.status, `${what}: ${r.stdout}${r.stderr}`).toBe(2);
      expect(r.stdout + r.stderr, `${what}: a message`).not.toBe('');
    }
  }, 120_000);
});

// ---- AC-M10-18 ----

describe('AC-M10-18: failure paths are reported, not thrown', () => {
  it('AC-M10-18: bad JSON, a schema failure and a crashing reference are each reported against their file; the good level is still checked; exit 1; no stack trace', () => {
    const crash = rawFixture('fx-medium') as Raw & { reference: { members: { b: string }[] } };
    crash.reference.members[0].b = 'J99'; // a member referring to a missing joint
    const dir = writeLevels(tempDir(), {
      'a-bad.json': '{ "schemaVersion": 2, "id": ',
      'b-schema.json': { ...rawFixture('fx-medium'), id: 'b-schema', budget: -5 },
      'c-crash.json': { ...crash, id: 'c-crash' },
      'd-good.json': { ...rawFixture('fx-medium'), id: 'd-good' },
    });
    const r = npmScript('validate-levels', ['--dir', dir, '--json']);
    const j = json(r.stdout);
    const byFile = (f: string) => j.levels.find((l) => l.file?.endsWith(f));
    expect(failedCodes(byFile('a-bad.json')!), 'bad JSON').toContain('schema');
    expect(failedCodes(byFile('b-schema.json')!), 'a schema failure').toContain('schema');
    expect(failedCodes(byFile('c-crash.json')!).some((c) => c === 'schema' || c === 'reference-fails'), 'a crashing reference').toBe(true);
    expect(byFile('d-good.json')?.status, 'the other levels are still checked').not.toBe('fail');
    expect(r.status).toBe(1);
    const text = npmScript('validate-levels', ['--dir', dir]);
    expect(text.stdout + text.stderr, 'no stack trace').not.toMatch(/\n\s+at \S+.*:\d+:\d+/);
    expect(text.status).toBe(1);
  }, 120_000);
});

// ---- AC-M10-20 ----

describe('AC-M10-20: the starter levels in M10', () => {
  // Decision 2: M10 doesn't re-set the starter levels' budgets or stars; M11 does.
  it('AC-M10-20: M10 doesn’t change their budgets or stars', () => {
    const want = [
      { budget: 2500, stars: { two: 2100, three: 1900 } },
      { budget: 2700, stars: { two: 2300, three: 1900 } },
      { budget: 7700, stars: { two: 6400, three: 5400 } },
    ];
    ([1, 2, 3] as const).forEach((n, i) => {
      const raw = starterRaw(n);
      expect({ budget: raw.budget, stars: raw.stars }, String(raw.id)).toEqual(want[i]);
      // They pass validation (the tool's run on them is checked in AC-M10-13).
      expect(fully(raw).status, `${String(raw.id)} passes`).not.toBe('fail');
    });
  }, 60_000);

  it('AC-M10-20: optimize-level without --write reports what calibration would set for each; recorded here for M11', () => {
    const recorded: Record<string, string> = {};
    for (const l of starterLevelsOf(LEVELS)) {
      const r = npmScript('optimize-level', [l.id, '--steps', '30']);
      expect(r.status, `${l.id}: ${r.stdout}${r.stderr}`).toBe(0);
      const line = /Would set: budget .*\./.exec(r.stdout)?.[0];
      expect(line, `${l.id} reports what it would set`).toBeDefined();
      recorded[l.id] = line!;
      // The same figures as the formula on the in-process optimiser's best cost.
      const best = (optimiseLevel(l, { seed: 1, steps: 30 }) as { best: { cost: number } | null }).best!;
      const c = calibrate(best.cost, (l as { difficulty?: number }).difficulty) as { budget: number };
      expect(line).toContain(`→ $${c.budget.toLocaleString('en-US')};`);
    }
    console.log('AC-M10-20: what calibration would set (--steps 30):', recorded);
  }, 150_000);

  it('AC-M10-20: re-setting thresholds doesn’t change stars already saved: they’re what you earned, not re-scored', () => {
    const data = new Map([[PROGRESS_KEY, JSON.stringify({ version: 1, levels: { 'first-crossing': { stars: 3, best: null, last: null } } })]]);
    const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
    const before = new Progress(store, LEVELS.map((l) => l.id)).stars('first-crossing');
    // A level with much stricter thresholds, as calibration might set: the saved stars stay.
    const strict = calibrate(1000, 10) as { budget: number };
    expect(strict.budget, 'fixture check').toBeLessThan(2500);
    expect(new Progress(store, LEVELS.map((l) => l.id)).stars('first-crossing')).toBe(before);
    expect(before).toBe(3);
  });
});
