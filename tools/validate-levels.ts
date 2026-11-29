// npm run validate-levels -- [--dir <folder>] [--level <id>] [--json] [--verbose]   (M10, AC-M10-13)
//
// Checks every level: the schema, feasibility, the reference and its margin, the budget and stars, the hints and
// "Why this works", and the stored calibration. Exit 0 when every level passes (warnings allowed), 1 when any fails,
// 2 on a usage error. A problem is reported against its file; a stack trace only with --verbose.
import { parseArgs } from 'node:util';
import { formatJson, formatReport, summarise } from '../src/validation/report';
import { failedFileReport, validateLevelFully, type LevelReport } from '../src/validation/validate';
import { UsageError, loadEntries } from './lib/levels';

function main(): number {
  const { values } = parseArgs({
    options: { dir: { type: 'string' }, level: { type: 'string' }, json: { type: 'boolean', default: false }, verbose: { type: 'boolean', default: false } },
    strict: true,
    allowPositionals: false,
  });
  const t0 = performance.now();
  const entries = loadEntries({ dir: values.dir, level: values.level });
  const reports: LevelReport[] = entries.map((e) => {
    if (e.problem) return failedFileReport(e.file, 'schema', e.problem, e.index);
    try {
      return validateLevelFully(e.raw, { index: e.index, file: e.file });
    } catch (err) {
      const text = values.verbose && err instanceof Error && err.stack ? err.stack : (err as Error).message;
      return failedFileReport(e.file, 'schema', `the checks crashed: ${text}`, e.index);
    }
  });
  const seconds = Math.max(0.001, Number(((performance.now() - t0) / 1000).toFixed(1)) || Number(((performance.now() - t0) / 1000).toFixed(3)));
  const summary = summarise(reports, seconds);
  console.log(values.json ? formatJson(summary) : formatReport(summary));
  return summary.failed ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (e) {
  if (e instanceof UsageError || (e instanceof TypeError && /Unknown option|argument/i.test(e.message)) || (e as { code?: string }).code?.startsWith('ERR_PARSE_ARGS')) {
    console.error(`validate-levels: ${(e as Error).message}`);
    console.error('Usage: npm run validate-levels -- [--dir <folder>] [--level <id>] [--json] [--verbose]');
    process.exitCode = 2;
  } else {
    console.error(`validate-levels: ${(e as Error).message}`);
    if (process.argv.includes('--verbose') && e instanceof Error) console.error(e.stack);
    process.exitCode = 1;
  }
}
