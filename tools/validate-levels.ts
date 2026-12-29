// npm run validate-levels -- [--dir <folder>] [--pack <id> | --all-packs] [--level <id>] [--json] [--verbose]   (M10, AC-M10-13; M18a1)
//
// Checks every level: the schema, feasibility, the reference and its margin, the budget and stars, the hints and
// "Why this works", and the stored calibration. Exit 0 when every level passes (warnings allowed), 1 when any fails,
// 2 on a usage error. A problem is reported against its file; a stack trace only with --verbose. With no pack option it works
// on the main pack, as before M18; --pack <id> on one pack, --all-packs on every pack, and --level <id> finds a level in any pack.
// Every run also checks the packs' level IDs and `pack` fields (AC-M18-01) and fails on a problem.
import { loadKnownDesigns } from './lib/known';
import { insideTower } from '../src/core/level';
import { loadLevel, validateLevel, migrateLevel } from '../src/core/level-schema';
import { parseArgs } from 'node:util';
import { formatJson, formatReport, summarise } from '../src/validation/report';
import { failedFileReport, validateLevelFully, type LevelReport } from '../src/validation/validate';
import { UsageError, loadEntries, packProblems } from './lib/levels';

function main(): number {
  const { values } = parseArgs({
    options: { dir: { type: 'string' }, pack: { type: 'string' }, 'all-packs': { type: 'boolean', default: false }, level: { type: 'string' }, json: { type: 'boolean', default: false }, verbose: { type: 'boolean', default: false } },
    strict: true,
    allowPositionals: false,
  });
  if (values.pack !== undefined && values['all-packs']) throw new UsageError("--pack and --all-packs can't be used together");
  const t0 = performance.now();
  const entries = loadEntries({ dir: values.dir, level: values.level, pack: values.pack, allPacks: values['all-packs'] });
  // The IDs and `pack` fields of every pack, whatever else was asked for (cheap, so never behind a flag).
  const problems = packProblems();
  for (const problem of problems) console.error(`validate-levels: ${problem}`);
  const reports: LevelReport[] = entries.map((e) => {
    if (e.problem) return failedFileReport(e.file, 'schema', e.problem, e.index);
    try {
      const raw = e.raw as { towers?: unknown };
      const level = raw?.towers && !validateLevel(migrateLevel(e.raw)).length ? loadLevel(e.raw) : null;
      if (level?.towers) for (const [i, known] of loadKnownDesigns(level.id).entries()) {
        const d = known.design as { joints: { x: number; y: number }[] };
        for (const [j, joint] of d.joints.entries()) {
          const tower = insideTower(level, joint);
          if (tower) return failedFileReport(e.file, 'schema', `known-designs/${level.id}.json designs[${i}].design.joints[${j}]: inside tower ${tower}`, e.index);
        }
      }
      return validateLevelFully(e.raw, { index: e.index, file: e.file, shipped: values.dir === undefined });
    } catch (err) {
      const text = values.verbose && err instanceof Error && err.stack ? err.stack : (err as Error).message;
      return failedFileReport(e.file, 'schema', `the checks crashed: ${text}`, e.index);
    }
  });
  const seconds = Math.max(0.001, Number(((performance.now() - t0) / 1000).toFixed(1)) || Number(((performance.now() - t0) / 1000).toFixed(3)));
  const summary = summarise(reports, seconds);
  console.log(values.json ? formatJson(summary) : formatReport(summary));
  return summary.failed || problems.length ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (e) {
  if (e instanceof UsageError || (e instanceof TypeError && /Unknown option|argument/i.test(e.message)) || (e as { code?: string }).code?.startsWith('ERR_PARSE_ARGS')) {
    console.error(`validate-levels: ${(e as Error).message}`);
    console.error('Usage: npm run validate-levels -- [--dir <folder>] [--pack <id> | --all-packs] [--level <id>] [--json] [--verbose]');
    process.exitCode = 2;
  } else {
    console.error(`validate-levels: ${(e as Error).message}`);
    if (process.argv.includes('--verbose') && e instanceof Error) console.error(e.stack);
    process.exitCode = 1;
  }
}
