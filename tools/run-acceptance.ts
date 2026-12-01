// Runs acceptance tests per milestone, gated by status (TESTING.md §3).
//
//   tsx tools/run-acceptance.ts [--milestones <file>] [--root <dir>] [--runners vitest,playwright] [--only M2,M3,…]
//
// --only runs just those milestones (CI splits the acceptance tests over several jobs this way).
//
// planned     -> skipped
// in-progress -> run; failures reported but do not fail the run. With a "built" list ({"status": "in-progress",
//                "built": ["AC-M13-19", …]}) only the tests of those criteria run; the rest are treated as planned.
// done        -> run; failures fail the run
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { findFiles } from './lib/files';
import { builtPattern, classify, exitCode, milestoneDir, parseBuilt, parseMilestones, selectMilestones, type Classification, type Outcome } from './lib/gate';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIN = (name: string) => path.join(REPO, 'node_modules', '.bin', name);

const { values } = parseArgs({
  options: {
    milestones: { type: 'string', default: path.join(REPO, 'tests/milestones.json') },
    root: { type: 'string', default: path.join(REPO, 'tests/acceptance') },
    runners: { type: 'string', default: 'vitest,playwright' },
    only: { type: 'string' },
  },
});

const runners = new Set(values.runners.split(',').map((r) => r.trim()));
const file: unknown = JSON.parse(fs.readFileSync(values.milestones, 'utf8'));
const statuses = parseMilestones(file);
const builtLists = parseBuilt(file, statuses);

function run(cmd: string, args: string[]): boolean {
  console.log(`\n$ ${path.basename(cmd)} ${args.join(' ')}`);
  return spawnSync(cmd, args, { cwd: REPO, stdio: 'inherit' }).status === 0;
}

/** How many tests a listing command names (0 when it can't tell). */
function count(cmd: string, args: string[], tally: (out: string) => number): number {
  const r = spawnSync(cmd, args, { cwd: REPO, encoding: 'utf8' });
  return tally(`${r.stdout}\n${r.stderr}`);
}

function runMilestone(id: string, built: string[] | undefined): Outcome {
  const dir = path.resolve(values.root, milestoneDir(id));
  const vitestFiles = runners.has('vitest') ? findFiles(dir, /\.test\.ts$/) : [];
  const playwrightFiles = runners.has('playwright') ? findFiles(dir, /\.spec\.ts$/) : [];
  if (vitestFiles.length + playwrightFiles.length === 0) return 'no-tests';

  // Only the built criteria's tests, by title (gate.ts builtPattern); with no list, every test.
  const pattern = built?.length ? builtPattern(built) : undefined;
  const vitestArgs = ['--config', path.join(REPO, 'tools/vitest.acceptance.config.ts'), '--dir', dir];
  // `--project=` form: a separate value would swallow the path as another project name.
  const playwrightArgs = ['--project=acceptance', path.relative(REPO, dir) + path.sep];
  if (pattern) {
    const v = count(BIN('vitest'), ['list', ...vitestArgs, '-t', pattern], (out) => (out.match(/^\S+\.test\.ts > /gm) ?? []).length);
    const p = count(BIN('playwright'), ['test', '--list', ...playwrightArgs, '--grep', pattern], (out) => Number(/Total: (\d+) tests?/.exec(out)?.[1] ?? 0));
    console.log(`${id}: ${built!.length} built criteria; selected ${v + p} tests (${v} logic, ${p} browser) of ${id}'s files`);
  }

  let ok = true;
  if (vitestFiles.length) ok = run(BIN('vitest'), ['run', ...vitestArgs, ...(pattern ? ['-t', pattern] : [])]) && ok;
  if (playwrightFiles.length) ok = run(BIN('playwright'), ['test', ...playwrightArgs, ...(pattern ? ['--grep', pattern] : [])]) && ok;
  return ok ? 'passed' : 'failed';
}

const results: [string, Classification][] = [];
for (const id of selectMilestones(Object.keys(statuses), values.only)) {
  const status = statuses[id];
  if (status !== 'planned') console.log(`\n=== ${id} (${status}) ===`);
  results.push([id, classify(status, status === 'planned' ? undefined : runMilestone(id, builtLists[id]))]);
}

console.log('\nAcceptance summary:');
for (const [id, r] of results) console.log(`  ${id}: ${r.label}`);
process.exit(exitCode(results.map(([, r]) => r)));
