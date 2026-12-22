// npm run optimize-level -- <level-id | --all> [--dir <folder>] [--seed n] [--steps n] [--start reference|mesh]
//   [--materials a,b] [--pier with|without|free|choose] [--piers P2,P5] [--rock-anchors] [--time-limit s] [--write] [--restricted] [--check]   (M10, M11)
//   [--pack <id> | --all-packs]   (M18a1: the main pack by default; with a level id the level is found in any pack)
//   [--only a,b | --except a,b]   (with --all: just those levels, or all but those; CI's calibration check runs in parts)
//
// Looks for the cheapest design that passes the full margin, and reports what calibration would set the level's budget
// and stars to; with --write it stores them (and the design) in the level's file. With --check it re-runs each
// calibrated level with its stored seed and steps and fails when the best cost has moved by more than 10%.
// Exit codes: 0 done, 1 a level failed (invalid, or drifted), 2 a usage error, 3 a restricted run found no design.
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { loadLevel, migrateLevel, validateLevel } from '../src/core/level-schema';
import { isMaterialId, type MaterialId } from '../src/core/materials';
import type { LevelSpec } from '../src/core/level';
import { calibrate } from '../src/validation/calibrate';
import { runRestricted, runsFor } from '../src/validation/restricted';
import type { RestrictedResult, RestrictedRunId } from '../src/core/level';
import { OPTIMISER_VERSION, optimiseLevel, type OptimiserResult } from '../src/validation/optimiser';
import { DRIFT_TOLERANCE } from '../src/validation/validate';
import { costOf } from '../src/validation/robustness';
import { UsageError, idOf, loadEntries, type LevelEntry } from './lib/levels';
import { cutOffLine, noDesignLine } from './lib/cut-off';
import { rewriteLevelFile } from './lib/rewrite';
import { knownDesignsFor, knownStartsFor, parseKnown } from './lib/known';
import type { Design } from '../src/core/design';

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const USAGE = 'Usage: npm run optimize-level -- <level-id | --all> [--only a,b | --except a,b] [--dir <folder>] [--seed n] [--steps n] [--start reference|mesh] [--materials a,b] [--pier with|without|free|choose] [--piers P2,P5] [--rock-anchors] [--time-limit s] [--write] [--restricted] [--check] [--pack <id> | --all-packs]';

const intOption = (name: string, v: string | undefined, min: number): number | undefined => {
  if (v === undefined) return undefined;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min) throw new UsageError(`--${name} must be a whole number${min > 0 ? ` of at least ${min}` : ''} (got "${v}")`);
  return n;
};

function main(): number {
  const { values, positionals } = parseArgs({
    options: {
      all: { type: 'boolean', default: false },
      dir: { type: 'string' },
      pack: { type: 'string' },
      'all-packs': { type: 'boolean', default: false },
      only: { type: 'string' },
      except: { type: 'string' },
      seed: { type: 'string' },
      steps: { type: 'string' },
      start: { type: 'string' },
      materials: { type: 'string' },
      pier: { type: 'string' },
      piers: { type: 'string' },
      'rock-anchors': { type: 'boolean', default: false },
      'time-limit': { type: 'string' },
      write: { type: 'boolean', default: false },
      restricted: { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
      verbose: { type: 'boolean', default: false },
    },
    strict: true,
    allowPositionals: true,
  });
  if (!values.all && positionals.length !== 1) throw new UsageError('give one level id, or --all');
  if (values.all && positionals.length) throw new UsageError('give either a level id or --all, not both');
  const start = values.start;
  if (start !== undefined && start !== 'reference' && start !== 'mesh') throw new UsageError(`--start must be reference or mesh (got "${start}")`);
  const pier = values.pier;
  if (pier !== undefined && pier !== 'with' && pier !== 'without' && pier !== 'free' && pier !== 'choose') throw new UsageError(`--pier must be with, without, free or choose (got "${pier}")`);
  if (pier !== undefined && values.piers !== undefined) throw new UsageError("--piers and --pier can't be used together");
  const pierSet = values.piers === undefined ? undefined : values.piers.split(',').map((p) => p.trim()).filter(Boolean);
  let materials: MaterialId[] | undefined;
  if (values.materials !== undefined) {
    const list = values.materials.split(',').map((m) => m.trim());
    const bad = list.find((m) => !isMaterialId(m));
    if (bad) throw new UsageError(`--materials: unknown material "${bad}"`);
    materials = list as MaterialId[];
  }
  const timeLimitText = values['time-limit'];
  const timeLimit = timeLimitText === undefined ? undefined : Number(timeLimitText);
  if (timeLimit !== undefined && !(timeLimit > 0)) throw new UsageError(`--time-limit must be a number of seconds > 0 (got "${timeLimitText}")`);
  const seed = intOption('seed', values.seed, Number.MIN_SAFE_INTEGER);
  const steps = intOption('steps', values.steps, 1);

  if (values.pack !== undefined && values['all-packs']) throw new UsageError("--pack and --all-packs can't be used together");
  if (values.only !== undefined && values.except !== undefined) throw new UsageError("--only and --except can't be used together");
  if ((values.only !== undefined || values.except !== undefined) && !values.all) throw new UsageError('--only and --except go with --all');
  const loaded = loadEntries({ dir: values.dir, level: values.all ? undefined : positionals[0], pack: values.pack, allPacks: values['all-packs'] });
  const entries = selectEntries(loaded, values.only, values.except);
  const restricted = materials !== undefined || (pier !== undefined && pier !== 'free' && pier !== 'choose') || pierSet !== undefined || values['rock-anchors'];
  let exit = 0;
  const bump = (code: number) => {
    exit = exit === 0 || code === 1 ? code : exit;
  };

  for (const entry of entries) {
    const label = (id: string | null) => `Level ${entry.index} (${id ?? entry.file ?? '?'})`;
    const id = idOf(entry.raw);
    let level: LevelSpec;
    try {
      if (entry.problem) throw new Error(entry.problem);
      const errors = validateLevel(migrateLevel(entry.raw));
      if (errors.length) throw new Error(errors.join('; '));
      level = loadLevel(entry.raw);
    } catch (e) {
      console.error(`${label(id)}: can't use this level: ${(e as Error).message}`);
      bump(1);
      continue;
    }

    const unknownSlot = pierSet?.find((p) => !(level.pierSlots ?? []).some((s) => s.id === p));
    if (unknownSlot !== undefined) throw new UsageError(`--piers: unknown pier slot "${unknownSlot}"`);
    // M16: on a level with two or more slots, calibration chooses the piers, and calibrate-check re-runs only stored sets.
    const several = (level.pierSlots ?? []).length >= 2;

    if (values.check) {
      const cal = level.calibration;
      if (!cal) {
        console.log(`${label(level.id)}: not calibrated, nothing to check`);
        continue;
      }
      // Known designs only for results stored with fromKnown (M15, AC-M15-02), so older results re-run exactly as stored.
      const startsFor = (stored: { fromKnown?: boolean }): Design[] => parseKnown(level, knownStartsFor(level.id, stored));
      const known = startsFor(cal);
      const r = optimiseLevel(level, { seed: cal.seed, steps: cal.steps, ...(several ? { piers: cal.design.piers ?? [] } : {}), ...(timeLimit !== undefined ? { timeLimit } : {}), ...(known.length ? { known } : {}) });
      if (r.stoppedByTimeLimit) console.log(timeLimitMessage(r));
      if (!r.best) {
        console.error(`${label(level.id)}: no checked design found within the budget (recorded ${money(cal.bestCost)}). Recalibrate with \`npm run optimize-level -- ${level.id} --write\``);
        bump(1);
        continue;
      }
      const change = cal.bestCost > 0 ? (r.best.cost - cal.bestCost) / cal.bestCost : r.best.cost === 0 ? 0 : Infinity;
      if (Math.abs(change) > DRIFT_TOLERANCE + 1e-9) {
        const pct = Math.round(Math.abs(change) * 100);
        console.error(`${label(level.id)}: best cost changed ${change < 0 ? '−' : '+'}${pct}% (${money(cal.bestCost)} → ${money(r.best.cost)}). Recalibrate with \`npm run optimize-level -- ${level.id} --write\``);
        bump(1);
      } else console.log(`${label(level.id)}: best cost ${money(r.best.cost)}, within 10% of the recorded ${money(cal.bestCost)}`);
      // The restricted runs, each with its stored seed and steps: found or not found must stay so, and a cost must stay within 10%.
      for (const [run, was] of Object.entries(cal.restricted ?? {}) as [RestrictedRunId, RestrictedResult][]) {
        const storedSet = several && (run === 'one-pier' || run === 'two-piers') && was.design ? { piers: was.design.piers ?? [] } : {};
        const now = runRestricted(level, run, { seed: was.seed, steps: was.steps, ...(timeLimit !== undefined ? { timeLimit } : {}), known: startsFor(was), ...storedSet });
        if (now.stoppedByTimeLimit) console.log(`${label(level.id)}: ${cutOffLine(run, now)}`);
        const recalibrate = `Recalibrate with \`npm run optimize-level -- ${level.id} --write --restricted\``;
        if ((now.best === null) !== (was.bestCost === null)) {
          console.error(`${label(level.id)}: the ${run} run ${now.best ? `now finds a design (${money(now.best.cost)})` : `no longer finds a design (it was ${money(was.bestCost!)})`}. ${recalibrate}`);
          bump(1);
        } else if (now.best && was.bestCost !== null) {
          const move = was.bestCost > 0 ? (now.best.cost - was.bestCost) / was.bestCost : 0;
          if (Math.abs(move) > DRIFT_TOLERANCE + 1e-9) {
            console.error(`${label(level.id)}: the ${run} run's best cost changed ${move < 0 ? '−' : '+'}${Math.round(Math.abs(move) * 100)}% (${money(was.bestCost)} → ${money(now.best.cost)}). ${recalibrate}`);
            bump(1);
          } else console.log(`${label(level.id)}: the ${run} run, ${money(now.best.cost)}, is within 10% of the recorded ${money(was.bestCost)}`);
        } else console.log(`${label(level.id)}: ${noDesignLine(run, now)}`);
      }
      continue;
    }

    // Designs people have found are starts too (M15, AC-M15-02).
    const known = knownDesignsFor(level);
    const choose = pier === 'choose' || (values.write && several && !restricted);
    const result = optimiseLevel(level, { ...(known.length ? { known } : {}), ...(seed !== undefined ? { seed } : {}), ...(steps !== undefined ? { steps } : {}), ...(start ? { start } : {}), ...(materials ? { materials } : {}), ...(pier ? { pier } : {}), ...(choose ? { pier: 'choose' as const } : {}), ...(pierSet ? { piers: pierSet } : {}), rockAnchors: values['rock-anchors'], ...(timeLimit !== undefined ? { timeLimit } : {}) });
    for (const set of result.sets ?? []) console.log(`  piers ${set.piers.join(', ') || 'none'}: ${set.cost === null ? 'no checked design within the budget' : money(set.cost)}`);
    if (result.stoppedByTimeLimit) console.log(timeLimitMessage(result));
    if (!result.best) {
      console.error(`${label(level.id)}: no checked design found within the budget`);
      bump(3);
      continue;
    }
    const ref = level.reference ? ` (the reference costs ${money(costOf(level, level.reference as never))})` : '';
    console.log(`${label(level.id)}: best checked design costs ${money(result.best.cost)}${ref}, after ${result.stepsRun} of ${result.steps} steps (seed ${result.seed})`);
    if (restricted) {
      console.log(values.write ? 'A restricted run never writes.' : 'A restricted run: nothing to set.');
      continue;
    }

    let want;
    try {
      want = calibrate(result.best.cost, level.difficulty);
    } catch (e) {
      console.error(`${label(level.id)}: ${(e as Error).message}`);
      bump(1);
      continue;
    }
    const stars = level.stars ?? { two: 0, three: 0 };
    console.log(`Would set: budget ${money(level.budget)} → ${money(want.budget)}; ★★ ${money(stars.two)} → ${money(want.stars.two)}; ★★★ ${money(stars.three)} → ${money(want.stars.three)}.`);
    let restrictedResults: Partial<Record<RestrictedRunId, RestrictedResult>> | undefined;
    if (values.restricted) {
      restrictedResults = {};
      for (const run of runsFor(level.id)) {
        // Against the budget and stars being set now, which is what the stored results are re-checked against.
        const r = runRestricted({ ...level, budget: want.budget, stars: want.stars }, run, { seed: result.seed, steps: result.steps, ...(timeLimit !== undefined ? { timeLimit } : {}), known });
        restrictedResults[run] = { bestCost: r.best?.cost ?? null, design: r.best ? JSON.parse(JSON.stringify(r.best.design)) : null, seed: r.seed, steps: r.steps, ...(known.length ? { fromKnown: true } : {}) };
        console.log(`  ${run}: ${r.best ? `best checked design costs ${money(r.best.cost)}` : 'no checked design found within the budget'}`);
      }
    }
    if (values.write && !result.stoppedByTimeLimit) {
      // Without --restricted, results stored earlier stay (calibrate-check flags them if they have drifted).
      writeCalibration(entry, level, want, result, restrictedResults ?? level.calibration?.restricted, known.length > 0);
    }
  }
  return exit;
}

/** The levels --only names, or all but those --except names. An unknown id is an error, so a renamed level can't drop out unseen. */
function selectEntries(entries: LevelEntry[], only: string | undefined, except: string | undefined): LevelEntry[] {
  const text = only ?? except;
  if (text === undefined) return entries;
  const ids = text.split(',').map((s) => s.trim()).filter(Boolean);
  const option = only !== undefined ? '--only' : '--except';
  if (!ids.length) throw new UsageError(`${option}: give at least one level id`);
  const unknown = ids.find((id) => !entries.some((e) => idOf(e.raw) === id));
  if (unknown !== undefined) throw new UsageError(`${option}: no level with the id "${unknown}"`);
  return entries.filter((e) => ids.includes(idOf(e.raw) ?? '') === (only !== undefined));
}

function timeLimitMessage(r: OptimiserResult): string {
  return `Stopped by the time limit after ${r.stepsRun} of ${r.steps} steps: this result can't be reproduced. Re-run with --steps ${r.stepsRun} to reproduce it.`;
}

function writeCalibration(entry: LevelEntry, level: LevelSpec, want: ReturnType<typeof calibrate>, result: OptimiserResult, restricted?: Partial<Record<RestrictedRunId, RestrictedResult>>, fromKnown = false): void {
  if (!entry.file || entry.text === null) throw new Error(`can't find the file of ${level.id} to write to`);
  const next = rewriteLevelFile(entry.text, {
    budget: want.budget,
    stars: want.stars,
    calibration: { bestCost: result.best!.cost, design: JSON.parse(JSON.stringify(result.best!.design)), seed: result.seed, steps: result.steps, optimiser: OPTIMISER_VERSION, ...(fromKnown ? { fromKnown: true } : {}), ...(restricted && Object.keys(restricted).length ? { restricted } : {}) },
  });
  fs.writeFileSync(entry.file, next);
  console.log(`Wrote budget, stars and calibration to ${entry.file}`);
}

try {
  process.exitCode = main();
} catch (e) {
  const code = (e as { code?: string }).code ?? '';
  if (e instanceof UsageError || code.startsWith('ERR_PARSE_ARGS')) {
    console.error(`optimize-level: ${(e as Error).message}`);
    console.error(USAGE);
    process.exitCode = 2;
  } else {
    console.error(`optimize-level: ${(e as Error).message}`);
    if (process.argv.includes('--verbose') && e instanceof Error) console.error(e.stack);
    process.exitCode = 1;
  }
}
