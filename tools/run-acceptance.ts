// Runs acceptance tests per milestone, gated by status (TESTING.md §3).
//
//   tsx tools/run-acceptance.ts [--milestones <file>] [--root <dir>] [--runners vitest,playwright] [--only M2,M3,…]
//                               [--ids AC-M13-01,AC-M9-13,…] [--shard i/n] [--resume]
//
// --only runs just those milestones (CI splits the acceptance tests over several jobs this way).
// --ids runs just those criteria's tests, still gated: a planned milestone's IDs, and an in-progress milestone's IDs
//       that aren't on its built list, are skipped and named.
// --shard runs part i of n: passed to Vitest and Playwright, so the n shards together run each selected test once.
// --resume skips a milestone whose last record (.test-cache/runs.jsonl, or $BRIDGE_RUN_RECORD) passed on this commit
//       with a clean working tree and the same selection, for example after a container restart killed a run.
// The browser builds run once, before the first Playwright call; later calls reuse them (BRIDGE_SKIP_BUILD=1).
// Every milestone prints its start time and duration, and the run ends with an "Acceptance finished" line, also when
// it's stopped by a signal.
//
// planned     -> skipped
// in-progress -> run; failures reported but do not fail the run. With an entry in the top-level "built" object
//                ("built": {"M13": ["AC-M13-19", …]}) only the tests of those criteria run, and their failures fail the
//                run, because they are finished; the rest are treated as planned.
// done        -> run; failures fail the run
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { findFiles } from './lib/files';
import { builtPattern, classify, mentionsCriteria, exitCode, milestoneDir, parseBuilt, parseMilestones, selectIds, selectMilestones, type Classification, type Outcome } from './lib/gate';
import { alreadyPassed, clock, duration, parseRecords, type RunRecord } from './lib/runlog';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIN = (name: string) => path.join(REPO, 'node_modules', '.bin', name);

const { values } = parseArgs({
  options: {
    milestones: { type: 'string', default: path.join(REPO, 'tests/milestones.json') },
    root: { type: 'string', default: path.join(REPO, 'tests/acceptance') },
    runners: { type: 'string', default: 'vitest,playwright' },
    only: { type: 'string' },
    ids: { type: 'string' },
    shard: { type: 'string' },
    resume: { type: 'boolean', default: false },
  },
});
if (values.only && values.ids) throw new Error('Use --only or --ids, not both');
const [, part, of] = /^([1-9]\d*)\/([1-9]\d*)$/.exec(values.shard ?? '') ?? [];
if (values.shard !== undefined && !(Number(part) <= Number(of))) throw new Error(`--shard must be i/n with 1 <= i <= n, not "${values.shard}"`);
const shardArgs = values.shard ? [`--shard=${values.shard}`] : [];

const runners = new Set(values.runners.split(',').map((r) => r.trim()));
const file: unknown = JSON.parse(fs.readFileSync(values.milestones, 'utf8'));
const statuses = parseMilestones(file);
const builtLists = parseBuilt(file, statuses);

const started = Date.now();
const env = { ...process.env };
function run(cmd: string, args: string[]): boolean {
  console.log(`\n[${clock()}] $ ${path.basename(cmd)} ${args.join(' ')}`);
  const ok = spawnSync(cmd, args, { cwd: REPO, stdio: 'inherit', env }).status === 0;
  // Build once per run: Playwright's global setup built everything on the first call.
  if (path.basename(cmd) === 'playwright') env.BRIDGE_SKIP_BUILD = '1';
  return ok;
}

const git = (args: string[]) => spawnSync('git', args, { cwd: REPO, encoding: 'utf8' }).stdout?.trim() ?? '';
const commit = git(['rev-parse', 'HEAD']) || 'unknown';
const clean = git(['status', '--porcelain', '--untracked-files=no']) === '';
const RECORD = process.env.BRIDGE_RUN_RECORD ?? path.join(REPO, '.test-cache', 'runs.jsonl');
const records = values.resume && fs.existsSync(RECORD) ? parseRecords(fs.readFileSync(RECORD, 'utf8')) : [];
function record(r: RunRecord): void {
  fs.mkdirSync(path.dirname(RECORD), { recursive: true });
  fs.appendFileSync(RECORD, JSON.stringify(r) + '\n');
}

// A killed run still says so in its log.
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
  process.on(sig, () => {
    console.log(`\n[${clock()}] Acceptance stopped by ${sig} after ${duration((Date.now() - started) / 1000)}`);
    process.exit(130);
  });
}

/** How many tests a listing command names (0 when it can't tell). */
function count(cmd: string, args: string[], tally: (out: string) => number): number {
  const r = spawnSync(cmd, args, { cwd: REPO, encoding: 'utf8' });
  return tally(`${r.stdout}\n${r.stderr}`);
}

function runMilestone(id: string, built: string[] | undefined, ids: string[] | undefined): Outcome {
  const dir = path.resolve(values.root, milestoneDir(id));
  // Only the chosen (--ids) or built criteria's tests, by title (gate.ts builtPattern); with neither, every test.
  const chosen = ids ?? (built?.length ? built : undefined);
  const pattern = chosen ? builtPattern(chosen) : undefined;
  // With a chosen list, only the files holding those tests (a planned slice's files may import code that isn't built).
  const holds = (f: string) => !chosen || mentionsCriteria(fs.readFileSync(f, 'utf8'), chosen);
  const vitestFiles = (runners.has('vitest') ? findFiles(dir, /\.test\.ts$/) : []).filter(holds);
  const playwrightFiles = (runners.has('playwright') ? findFiles(dir, /\.spec\.ts$/) : []).filter(holds);
  if (vitestFiles.length + playwrightFiles.length === 0) return 'no-tests';
  const rel = (f: string) => path.relative(REPO, f);
  const vitestArgs = ['--config', path.join(REPO, 'tools/vitest.acceptance.config.ts'), ...(chosen ? vitestFiles.map(rel) : ['--dir', dir])];
  // `--project=` form: a separate value would swallow the path as another project name.
  const playwrightArgs = ['--project=acceptance', ...(chosen ? playwrightFiles.map(rel) : [path.relative(REPO, dir) + path.sep])];
  // With a pattern, count first: a runner with nothing selected is skipped (Playwright fails on "no tests found").
  let v = vitestFiles.length;
  let p = playwrightFiles.length;
  if (pattern) {
    if (v) v = count(BIN('vitest'), ['list', ...vitestArgs, '-t', pattern], (out) => (out.match(/^\S+\.test\.ts > /gm) ?? []).length);
    if (p) p = count(BIN('playwright'), ['test', '--list', ...playwrightArgs, '--grep', pattern], (out) => Number(/Total: (\d+) tests?/.exec(out)?.[1] ?? 0));
    console.log(`${id}: ${chosen!.length} ${ids ? 'chosen' : 'built'} criteria; selected ${v + p} tests (${v} logic, ${p} browser) of ${id}'s files`);
    if (v + p === 0) return 'no-tests';
  }

  let ok = true;
  // --passWithNoTests: with --shard, Vitest otherwise fails when there are fewer files than shards.
  if (v) ok = run(BIN('vitest'), ['run', ...vitestArgs, ...(pattern ? ['-t', pattern] : []), ...shardArgs, ...(values.shard ? ['--passWithNoTests'] : [])]) && ok;
  if (p) ok = run(BIN('playwright'), ['test', ...playwrightArgs, ...(pattern ? ['--grep', pattern] : []), ...shardArgs]) && ok;
  return ok ? 'passed' : 'failed';
}

const picked = values.ids ? selectIds(values.ids, statuses, builtLists) : undefined;
for (const s of picked?.skipped ?? []) console.log(`--ids: skipping ${s.id} (${s.reason})`);
const milestones = picked ? Object.keys(picked.byMilestone) : selectMilestones(Object.keys(statuses), values.only);
console.log(`[${clock()}] Acceptance started on ${commit.slice(0, 7)}${clean ? '' : ' (uncommitted changes)'}: ${milestones.join(', ') || 'nothing to run'}`);

const results: [string, Classification, string][] = [];
for (const id of milestones) {
  const status = statuses[id];
  const ids = picked?.byMilestone[id];
  const chosen = ids ? `ids:${ids.join(',')}` : builtLists[id]?.length ? `built:${builtLists[id].join(',')}` : 'all';
  // A passed shard only lets --resume skip that same shard.
  const selection = values.shard ? `${chosen} shard:${values.shard}` : chosen;
  const key = { commit, milestone: id, selection, runners: values.runners };
  if (status !== 'planned' && values.resume && clean && alreadyPassed(records, key)) {
    console.log(`\n=== ${id} (${status}): passed on ${commit.slice(0, 7)} in an earlier run; skipped (--resume) ===`);
    results.push([id, classify(status, 'passed'), 'earlier run']);
    continue;
  }
  if (status !== 'planned') console.log(`\n[${clock()}] === ${id} (${status}) ===`);
  const t0 = Date.now();
  const outcome = status === 'planned' ? undefined : runMilestone(id, builtLists[id], ids);
  const seconds = (Date.now() - t0) / 1000;
  if (outcome) record({ at: new Date().toISOString(), ...key, clean, outcome, seconds: Math.round(seconds * 10) / 10 });
  results.push([id, classify(status, outcome, !!builtLists[id]?.length), outcome ? duration(seconds) : '']);
}

console.log('\nAcceptance summary:');
for (const [id, r, took] of results) console.log(`  ${id}: ${r.label}${took ? ` (${took})` : ''}`);
const code = exitCode(results.map(([, r]) => r));
console.log(`[${clock()}] Acceptance finished: exit ${code} after ${duration((Date.now() - started) / 1000)}`);
process.exit(code);
