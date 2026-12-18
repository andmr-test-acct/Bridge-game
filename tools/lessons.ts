// npm run lessons [-- <level-id>] [--pack <id> | --all-packs] [--run]   (M15, AC-M15-04; M18a1: the main pack by default)
//
// The lesson check: one table, a row per check of each level (docs/acceptance/M15-lessons.md). Each cost is the best
// known: the stored result, or a known design (tests/fixtures/known-designs) that keeps to the run's restriction and
// passes the margin there. With --run, each run is also run fresh, with its stored seed and steps, from the known
// designs. It never prints a design. Exit codes: 0 done (whatever the verdicts), 2 a usage error.
import { parseArgs } from 'node:util';
import { loadLevel } from '../src/core/level-schema';
import type { LevelSpec } from '../src/core/level';
import { formatLessonTable, lessonsFor, lessonRows, type LessonRow, type RunRef } from '../src/validation/lessons';
import { optimiseLevel } from '../src/validation/optimiser';
import { runRestricted } from '../src/validation/restricted';
import { UsageError, idOf, loadEntries } from './lib/levels';
import { knownDesignsFor } from './lib/known';

const USAGE = 'Usage: npm run lessons [-- <level-id>] [--pack <id> | --all-packs] [--run]';

/** Fresh runs of the runs a level's checks compare, each with its stored seed and steps (the level's own when not stored). */
function freshRuns(level: LevelSpec, known: ReturnType<typeof knownDesignsFor>): Partial<Record<RunRef, number | null>> {
  const cal = level.calibration;
  const out: Partial<Record<RunRef, number | null>> = {};
  const refs = new Set(lessonsFor(level.id).flatMap((c) => [c.with, c.without]));
  for (const ref of refs) {
    const stored = ref === 'level' ? cal : cal?.restricted?.[ref];
    const seed = stored?.seed ?? cal?.seed ?? 1;
    const steps = stored?.steps ?? cal?.steps ?? 300;
    const r = ref === 'level' ? optimiseLevel(level, { seed, steps, ...(known.length ? { known } : {}) }) : runRestricted(level, ref, { seed, steps, known });
    out[ref] = r.best?.cost ?? null;
  }
  return out;
}

function main(): number {
  const { values, positionals } = parseArgs({ options: { run: { type: 'boolean', default: false }, pack: { type: 'string' }, 'all-packs': { type: 'boolean', default: false } }, strict: true, allowPositionals: true });
  if (positionals.length > 1) throw new UsageError('give at most one level id');
  if (values.pack !== undefined && values['all-packs']) throw new UsageError("--pack and --all-packs can't be used together");
  const entries = loadEntries({ level: positionals[0], pack: values.pack, allPacks: values['all-packs'] });
  const rows: LessonRow[] = [];
  for (const entry of entries) {
    const level = loadLevel(entry.raw);
    const known = knownDesignsFor(level);
    if (values.run) console.error(`Running ${idOf(entry.raw)} fresh…`);
    rows.push(...lessonRows(entry.index, level, known, values.run ? freshRuns(level, known) : {}));
  }
  console.log(formatLessonTable(rows));
  return 0;
}

try {
  process.exitCode = main();
} catch (e) {
  const code = (e as { code?: string }).code ?? '';
  console.error(`lessons: ${(e as Error).message}`);
  if (e instanceof UsageError || code.startsWith('ERR_PARSE_ARGS')) {
    console.error(USAGE);
    process.exitCode = 2;
  } else process.exitCode = 1;
}
