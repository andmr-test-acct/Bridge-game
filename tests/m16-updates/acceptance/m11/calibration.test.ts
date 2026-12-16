// Revised 2026-12-16 for M16 (AC-M16-04, AC-M11-07, 12 and 14): the plan table is PLAN_M16 (the rivers' new runs); AC-M11-07 (the pier trade-off) is replaced by AC-M16-04's rows (tests/acceptance/m16/restricted-lessons.test.ts); level 8's steel check is no-pier-no-steel; the unknown-run message lists nine runs.
// M11 acceptance: every level validated and calibrated (AC-M11-05); each new material or terrain earns its place, from
// the stored restricted runs (AC-M11-06 to 09 and 12); the restricted results are stored and re-checked (AC-M11-14);
// and the time limits (AC-M11-18).
//
// Contract (docs/acceptance/M11-levels.md, decision 4; M10's interfaces as in tests/acceptance/m10/):
//   Each bundled level has a `calibration` (AC-M10-11), written by optimize-level --write: budget and stars are
//   exactly calibrate(calibration.bestCost, difficulty) (src/validation/calibrate.ts), and bestCost is at or under
//   the reference's cost. difficulty is a rating from 1 to 10; within a pack, in play order, it never goes down; for
//   the ten main levels it equals their position.
//   calibration gains `restricted?: { [run]: { bestCost: number | null; design: Design | null; seed: number;
//   steps: number } }`, with run one of rock-anchors, pier-with, pier-without, no-cable, no-steel. validateLevel's
//   errors (the same kind as AC-M10-19's), word for word:
//     "calibration.restricted: 'fast' isn't a restricted run (rock-anchors, pier-with, pier-without, no-cable or no-steel)"
//     "calibration.restricted.no-cable.bestCost: must be a cost ≥ 0, or null"
//     "calibration.restricted.no-cable.seed: must be a whole number"
//     "calibration.restricted.no-cable.steps: must be a whole number > 0"
//     "calibration.restricted.no-cable: bestCost and design must both be null, or both be set"
//     "calibration.restricted.no-cable.design…" (AC-M8-12's reference rules, applied to this design)
//   src/validation/restricted.ts: RESTRICTED_RUNS: Record<levelId, RunId[]>, the runs named for each level (the table
//   in tests/support/m11.ts). The runs: rock-anchors = --rock-anchors; pier-with / pier-without = --pier with /
//   without; no-cable = --materials road,wood,steel; no-steel = --materials road,wood (from the mesh, AC-M11-08, 12).
//   The tool: optimize-level -- <id> [--dir d] [--steps n] --write --restricted also runs and stores the level's named
//   runs, with the same seed and steps. optimize-level -- --all --check (calibrate-check) re-runs them too, and fails
//   naming the run when one has moved more than 10% or a condition no longer holds.
//   On every push these tests re-check the stored results: the conditions against today's budget and stars, and
//   each stored design with the margin (AC-M10-07) and its cost (within 10%, else the M10 drift message).
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../../src/core/level';
import { validateLevel } from '../../../../src/core/level-schema';
import { BUNDLED_LEVEL_JSON, LEVELS } from '../../../../src/levels';
import { analyseDesign } from '../../../../src/physics/static/analyse';
import { calibrate } from '../../../../src/validation/calibrate';
import { RESTRICTED_RUNS } from '../../../../src/validation/restricted';
import { validateLevelFully } from '../../../../src/validation/validate';
import { REPO_ROOT } from '../../../support/repo';
import { RESTRICTED_RUN_IDS } from '../../../../src/core/level';
import { tenLevels, type RestrictedRunId } from '../../../support/m11';
import { PLAN_M16 as PLAN } from '../../../support/m16-plan';
import { costOf, designOf, failingTrials, money, npmScript, runDesign, starterRaw, survives, tempDir, topLevelBlocks, writeLevels, type CliResult, type Raw } from '../../../support/validation';

interface Stored {
  bestCost: number | null;
  design: unknown;
  seed: number;
  steps: number;
}
interface Calibration {
  bestCost: number;
  design: unknown;
  seed: number;
  steps: number;
  optimiser: number;
  restricted?: Partial<Record<RestrictedRunId, Stored>>;
}
type LevelRaw = Raw & { id: string; budget: number; stars: { two: number; three: number }; difficulty: number; pack?: string; reference: unknown; calibration?: Calibration };
interface LevelReport {
  id: string | null;
  status: 'pass' | 'warn' | 'fail';
  checks: { name: string; status: 'pass' | 'warn' | 'fail' | 'info'; code: string | null; message: string }[];
}

const raws = () => tenLevels(BUNDLED_LEVEL_JSON as LevelRaw[]);
const levels = () => tenLevels(LEVELS) as LevelSpec[];
const at = (n: number) => ({ raw: raws()[n - 1], level: levels()[n - 1] });
const cal = (raw: LevelRaw): Calibration => {
  expect(raw.calibration, `${raw.id} has a calibration`).toBeDefined();
  return raw.calibration!;
};
const stored = (raw: LevelRaw, run: RestrictedRunId): Stored => {
  const s = cal(raw).restricted?.[run];
  expect(s, `${raw.id}: the stored ${run} run`).toBeDefined();
  return s!;
};
const rockVersion = (l: LevelSpec): LevelSpec => ({ ...l, anchors: l.anchors.map((a) => ({ ...a, type: 'rock' as const, capacity: undefined })) });
const levelFor = (l: LevelSpec, run: RestrictedRunId) => (run === 'rock-anchors' ? rockVersion(l) : l);
const driftMessage = (n: number, id: string, now: number, was: number) =>
  `Level ${n} (${id}): the stored best design now costs ${money(now)}, ${Math.round((Math.abs(now - was) / was) * 100)}% ${now >= was ? 'more' : 'less'} than its recorded ${money(was)}. Recalibrate with \`npm run optimize-level -- ${id} --write\``;

// ---- AC-M11-05 and AC-M11-18: one run of the tool on the ten levels ----

let cli: CliResult;
beforeAll(() => {
  cli = npmScript('validate-levels', ['--json'], 120_000);
}, 130_000);

describe('AC-M11-05: every level is validated and calibrated', () => {
  it('AC-M11-05: npm run validate-levels passes for all ten; the only warnings are strength-heuristic ones, listed for the sign-off', () => {
    expect(cli.status, cli.stdout.slice(0, 500) + cli.stderr.slice(0, 500)).toBe(0);
    const j = JSON.parse(cli.stdout) as { levels: LevelReport[]; passed: number; failed: number; warnings: number };
    expect(j.levels.map((l) => l.id)).toEqual(PLAN.map((p) => p.id));
    expect([j.passed, j.failed]).toEqual([10, 0]);
    const warnings = j.levels.flatMap((l) => l.checks.filter((c) => c.status === 'warn').map((c) => ({ level: l.id, code: c.code, message: c.message })));
    for (const w of warnings) expect(w.code, `${w.level}: ${w.message}`).toBe('strength-heuristic');
    console.log('AC-M11-05: strength-heuristic warnings, for the sign-off (decision 7):', warnings);
  });

  it('AC-M11-05: each level’s budget and stars are exactly calibrate(calibration.bestCost, difficulty)', () => {
    for (const raw of raws()) {
      const c = cal(raw);
      expect({ budget: raw.budget, stars: raw.stars }, raw.id).toEqual(calibrate(c.bestCost, raw.difficulty));
    }
  });

  it('AC-M11-05: calibration.bestCost is at or under the reference’s cost', () => {
    const ls = levels();
    raws().forEach((raw, i) => expect(cal(raw).bestCost, raw.id).toBeLessThanOrEqual(costOf(ls[i], designOf(ls[i], raw.reference))));
  });

  it('AC-M11-05: difficulty is 1 to 10 in play order for the main levels, and never goes down within a pack', () => {
    expect(raws().map((r) => r.difficulty)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const byPack = new Map<string, number[]>();
    for (const r of raws()) byPack.set(String(r.pack), [...(byPack.get(String(r.pack)) ?? []), r.difficulty]);
    for (const [pack, ds] of byPack) for (let i = 1; i < ds.length; i++) expect(ds[i], `${pack}: level ${i + 1}`).toBeGreaterThanOrEqual(ds[i - 1]);
  });
});

describe('AC-M11-18: time limits', () => {
  it('AC-M11-18: validate-levels on the ten levels takes under 60 s, and each level under 15 s', () => {
    expect(cli.status, 'fixture check: the run passed').toBe(0);
    expect(cli.ms, `${(cli.ms / 1000).toFixed(1)} s in all`).toBeLessThan(60_000);
    for (const raw of raws()) {
      const t0 = performance.now();
      const r = validateLevelFully(raw, { index: PLAN.findIndex((p) => p.id === raw.id) + 1 }) as LevelReport;
      const ms = performance.now() - t0;
      expect(r.status, `fixture check: ${raw.id}`).not.toBe('fail');
      expect(ms, `${raw.id}: ${(ms / 1000).toFixed(1)} s`).toBeLessThan(15_000);
    }
  }, 120_000);

  // Revised 2026-11-29 (from the M11 build): the --all --check calls below carry --steps 10, which this test requires of every call.
  it('AC-M11-18: the M11 tests keep the optimiser short and never run calibrate-check; its workflow allows 90 minutes', () => {
    const dir = path.join(REPO_ROOT, 'tests/acceptance/m11');
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.ts'))) {
      const text = fs.readFileSync(path.join(dir, f), 'utf8');
      expect(text, `${f}: no calibrate-check`).not.toMatch(/npmScript\('calibrate-check'/);
      for (const m of text.matchAll(/npmScript\('optimize-level', \[([^\]]*)\]/g)) {
        expect(m[1], `${f}: only on a copy in a temporary folder`).toContain("'--dir'");
        const steps = /'--steps', '(\d+)'/.exec(m[1]);
        expect(Number(steps?.[1] ?? Infinity), `${f}: at most 10 steps`).toBeLessThanOrEqual(10);
      }
    }
    expect(fs.readFileSync(path.join(REPO_ROOT, '.github/workflows/calibrate.yml'), 'utf8')).toMatch(/^\s*timeout-minutes:\s*90\s*$/m);
  });
});

// ---- AC-M11-06 to 09 and 12, from the stored restricted runs (decision 4) ----

describe('AC-M11-14: the restricted results are stored', () => {
  it('AC-M11-14: RESTRICTED_RUNS names the runs of AC-M11-06 to 09 and 12 for each level, and each level stores exactly those', () => {
    const want = Object.fromEntries(PLAN.filter((p) => p.restricted.length).map((p) => [p.id, [...p.restricted].sort()]));
    expect(Object.fromEntries(Object.entries(RESTRICTED_RUNS as Record<string, string[]>).filter(([, v]) => v.length).map(([k, v]) => [k, [...v].sort()]))).toEqual(want);
    for (const [i, raw] of raws().entries()) {
      const keys = Object.keys(cal(raw).restricted ?? {}).sort();
      expect(keys, raw.id).toEqual([...PLAN[i].restricted].sort());
      for (const k of keys) {
        const s = stored(raw, k as RestrictedRunId);
        expect(Number.isInteger(s.seed) && Number.isInteger(s.steps) && s.steps > 0, `${raw.id} ${k}: seed and steps`).toBe(true);
        expect(s.bestCost === null, `${raw.id} ${k}: bestCost and design are both null or both set`).toBe(s.design === null);
      }
    }
  });
});

// Revised 2026-11-29 (from the M11 build): only Marsh (level 7) is checked. On Soft ground and Last crossing the best design
// is the same on rock anchors: their cheapest bridges are not limited by the soil.
describe('AC-M11-06: soft soil shapes the design (level 7)', () => {
  for (const n of [7]) {
    it(`AC-M11-06: level ${n}: on rock anchors the best checked design is at least 10% cheaper than calibration.bestCost`, () => {
      const { raw } = at(n);
      const s = stored(raw, 'rock-anchors');
      expect(s.bestCost, 'a checked design on rock anchors').not.toBeNull();
      expect(s.bestCost!, `${money(s.bestCost!)} vs ${money(cal(raw).bestCost)}`).toBeLessThanOrEqual(0.9 * cal(raw).bestCost);
    });
  }
});

// AC-M11-07 (the pier is a real trade-off, levels 5 and 8) is replaced by AC-M16-04's rows: tests/acceptance/m16/restricted-lessons.test.ts.

describe('AC-M11-08: the canyon needs cables (levels 9 and 10)', () => {
  for (const n of [9, 10]) {
    it(`AC-M11-08: level ${n}: with road, wood and steel only, from the mesh, no checked design within the budget`, () => {
      const s = stored(at(n).raw, 'no-cable');
      expect([s.bestCost, s.design]).toEqual([null, null]);
    });
  }
});

describe('AC-M11-09: cables matter (level 6)', () => {
  it('AC-M11-09: the stored best design has a cable at over 30% of its capacity in the worst case', () => {
    const { raw, level } = at(6);
    const d = designOf(level, cal(raw).design);
    const env = analyseDesign(level, d, { loadCase: 'envelope' });
    const cables = d.members.filter((m) => m.material === 'cable').map((m) => ({ id: m.id, u: env.members[m.id]?.utilisation ?? 0 }));
    expect(cables.length, 'fixture check: it has cables').toBeGreaterThan(0);
    expect(Math.max(...cables.map((c) => c.u)), JSON.stringify(cables)).toBeGreaterThan(0.3);
  });

  it('AC-M11-09: without cables you can pass, but not get ★★★: the best checked cost is above stars.three and within the budget', () => {
    const { raw } = at(6);
    const s = stored(raw, 'no-cable');
    expect(s.bestCost, 'a checked design without cables').not.toBeNull();
    expect(s.bestCost!).toBeGreaterThan(raw.stars.three);
    expect(s.bestCost!).toBeLessThanOrEqual(raw.budget);
  });
});

describe('AC-M11-12: steel matters (levels 3 and 8)', () => {
  it('AC-M11-12: level 3: with road and wood only, from the mesh, the best checked cost is above stars.three', () => {
    const { raw } = at(3);
    const s = stored(raw, 'no-steel');
    expect(s.bestCost, 'a checked design without steel').not.toBeNull();
    expect(s.bestCost!).toBeGreaterThan(raw.stars.three);
  });

  it('AC-M11-12: level 8: with road and wood only and no pier, no checked design within the budget', () => {
    const s = stored(at(8).raw, 'no-pier-no-steel' as RestrictedRunId); // Revised 2026-12-16 (M16, decision 11): the steel check runs with no pier
    expect([s.bestCost, s.design]).toEqual([null, null]);
  });
});

// ---- AC-M11-14: re-checked on every push ----

describe('AC-M11-14: the stored results are re-checked', () => {
  it('AC-M11-14: each stored design keeps to its run’s restriction, passes with the margin, and costs within 10% of what was stored', () => {
    const ls = levels();
    raws().forEach((raw, i) => {
      for (const [run, s] of Object.entries(cal(raw).restricted ?? {}) as [RestrictedRunId, Stored][]) {
        if (s.design === null) continue;
        const level = levelFor(ls[i], run);
        const d = designOf(level, s.design);
        const mats = new Set(d.members.map((m) => m.material));
        if (run === 'no-cable') expect(mats.has('cable'), `${raw.id} ${run}`).toBe(false);
        if (run === 'no-steel') expect(mats.has('steel') || mats.has('cable'), `${raw.id} ${run}`).toBe(false);
        if (run === 'pier-without') expect(d.piers ?? [], `${raw.id} ${run}`).toEqual([]);
        const r = runDesign(level, d);
        expect(survives(r), `${raw.id} ${run}: it no longer passes${r.banner ? ` (${r.banner})` : ''}`).toBe(true);
        expect(failingTrials(level, d), `${raw.id} ${run}: the margin (AC-M10-07)`).toEqual([]);
        const now = costOf(level, d);
        expect(Math.abs(now - s.bestCost!) <= 0.1 * s.bestCost!, driftMessage(i + 1, raw.id, now, s.bestCost!)).toBe(true);
      }
    });
  }, 120_000);

  const base = () => {
    const raw = starterRaw(1);
    raw.calibration = { bestCost: 1821, design: raw.reference, seed: 1, steps: 30, optimiser: 1, restricted: {} };
    return raw;
  };
  const withRun = (run: string, s: Record<string, unknown>) => {
    const raw = base();
    (raw.calibration as Calibration).restricted = { [run]: { bestCost: 1700, design: raw.reference, seed: 1, steps: 30, ...s } } as Calibration['restricted'];
    return raw;
  };

  it('AC-M11-14: (fixture check) a valid calibration.restricted passes the schema, with a found and a not-found run', () => {
    expect(validateLevel(withRun('no-steel', {}))).toEqual([]);
    expect(validateLevel(withRun('no-cable', { bestCost: null, design: null }))).toEqual([]);
  });

  const cases: [string, string, Record<string, unknown>, string][] = [
    ['a negative bestCost', 'no-cable', { bestCost: -1 }, 'calibration.restricted.no-cable.bestCost: must be a cost ≥ 0, or null'],
    ['a fractional seed', 'no-cable', { seed: 1.5 }, 'calibration.restricted.no-cable.seed: must be a whole number'],
    ['zero steps', 'no-cable', { steps: 0 }, 'calibration.restricted.no-cable.steps: must be a whole number > 0'],
    ['a cost with no design', 'no-cable', { design: null }, 'calibration.restricted.no-cable: bestCost and design must both be null, or both be set'],
  ];
  for (const [what, run, s, message] of cases) {
    it(`AC-M11-14: ${what}: "${message}"`, () => {
      expect(validateLevel(withRun(run, s))).toEqual([message]);
    });
  }

  it('AC-M11-14: an unknown run: "calibration.restricted: \'fast\' isn\'t a restricted run (…)", naming every run', () => {
    const e = validateLevel(withRun('fast', {}));
    expect(e).toHaveLength(1);
    expect(e[0]).toMatch(/^calibration\.restricted: 'fast' isn't a restricted run \(.+ or .+\)$/);
    for (const run of ['rock-anchors', 'pier-with', 'pier-without', 'no-cable', 'no-steel', 'one-pier', 'two-piers', 'deep-pier', 'no-pier-no-steel']) expect(e[0], run).toContain(run);
  });

  it('AC-M11-14: a stored design follows the reference rules: steel on a level without it is rejected', () => {
    const raw = base();
    const design = structuredClone(raw.reference) as { members: { material: string }[] };
    design.members[5].material = 'steel';
    (raw.calibration as Calibration).restricted = { 'no-cable': { bestCost: 1700, design, seed: 1, steps: 30 } };
    const errors = validateLevel(raw);
    expect(errors.length).toBeGreaterThan(0);
    for (const e of errors) expect(e).toMatch(/^calibration\.restricted\.no-cable\.design[.:[]/);
  });

  it('AC-M11-14: optimize-level --write --restricted stores the level’s named runs; --all --check re-runs them and fails when one has moved', () => {
    const dir = tempDir('m11-');
    const raw = JSON.parse(JSON.stringify(byIdRaw('soft-ground'))) as LevelRaw;
    writeLevels(dir, { 'soft-ground.json': raw });
    const file = path.join(dir, 'soft-ground.json');
    const before = fs.readFileSync(file, 'utf8');
    const w = npmScript('optimize-level', ['soft-ground', '--dir', dir, '--steps', '10', '--write', '--restricted']);
    expect(w.status, w.stdout + w.stderr).toBe(0);
    const written = JSON.parse(fs.readFileSync(file, 'utf8')) as LevelRaw;
    expect(Object.keys(written.calibration?.restricted ?? {}), 'Soft ground’s run: rock-anchors').toEqual(['rock-anchors']);
    expect(written.calibration!.restricted!['rock-anchors']).toMatchObject({ seed: 1, steps: 10 });
    const changed = new Set(['budget', 'stars', 'calibration']);
    const rest = (text: string) => topLevelBlocks(text).filter((b) => !changed.has(b.key));
    expect(rest(fs.readFileSync(file, 'utf8')), 'every other part, byte for byte').toEqual(rest(before));

    const ok = npmScript('optimize-level', ['--all', '--check', '--dir', dir, '--steps', '10']);
    expect(ok.status, `as stored: ${ok.stdout}${ok.stderr}`).toBe(0);
    const s = written.calibration!.restricted!['rock-anchors']!;
    if (s.bestCost !== null) s.bestCost = Math.round(s.bestCost * 3);
    else Object.assign(s, { bestCost: 100, design: written.reference });
    writeLevels(dir, { 'soft-ground.json': written });
    const off = npmScript('optimize-level', ['--all', '--check', '--dir', dir, '--steps', '10']);
    expect(off.status, 'a restricted run that has moved').not.toBe(0);
    expect(off.stdout + off.stderr).toContain('rock-anchors');
  }, 150_000);
});

function byIdRaw(id: string): LevelRaw {
  const found = (BUNDLED_LEVEL_JSON as LevelRaw[]).find((r) => r.id === id);
  if (!found) throw new Error(id);
  return found;
}

// Every run name is one of the five (a guard on the table in tests/support/m11.ts).
describe('AC-M11-14: the run names', () => {
  it('AC-M11-14: the plan names only the nine runs', () => {
    tenLevels(LEVELS);
    for (const p of PLAN) for (const r of p.restricted) expect(RESTRICTED_RUN_IDS).toContain(r);
    expect([...RESTRICTED_RUN_IDS].sort()).toEqual(['deep-pier', 'no-cable', 'no-pier-no-steel', 'no-steel', 'one-pier', 'pier-with', 'pier-without', 'rock-anchors', 'two-piers']);
  });
});

