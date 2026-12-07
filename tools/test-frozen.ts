// Long test runs on a frozen copy of the last commit, with a log that says when it started, how it ended and whether
// the machine restarted in between (decided 2026-12-07, docs/test-speed-measurements.md; docs/TESTING.md §6).
//
//   tsx tools/test-frozen.ts run <npm script> [args…]   e.g.  npm run test:frozen -- test:acceptance --ids AC-M13-01
//   tsx tools/test-frozen.ts status                     e.g.  npm run test:status
//
// run: makes a git worktree of HEAD in .test-cache/frozen/<commit> (uncommitted changes are NOT included; it says so),
// with its own builds, so editing or rebuilding the main checkout can't change a run in progress. It runs the npm
// script there, copying its output to .test-cache/logs/<time>-<script>.log, between a START and an EXIT line.
// Acceptance records go to the main checkout's .test-cache/runs.jsonl, so `--resume` works on the next frozen run.
// Start it as a tracked background task (Bash run_in_background), never with nohup: an untracked process dies a few
// minutes after the chat goes idle.
//
// status: the latest frozen run: its command, commit and age; whether it's still running, finished (with its exit
// code), or died (its process is gone with no EXIT line, or the machine restarted since it started); the log's last
// lines; and the failing tests so far.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { failureReport } from './lib/failures';
import { clock, duration } from './lib/runlog';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(REPO, '.test-cache');
const STATE = path.join(CACHE, 'frozen-latest.json');

interface State {
  pid: number;
  script: string;
  args: string[];
  commit: string;
  dirty: boolean;
  log: string;
  startedAt: number;
  /** Machine boot time (ms) when the run started; a later boot time means a restart. */
  bootAt: number;
}

const git = (args: string[], cwd = REPO) => spawnSync('git', args, { cwd, encoding: 'utf8' });
const bootTime = () => Date.now() - os.uptime() * 1000;
const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

function freeze(commit: string): string {
  const dir = path.join(CACHE, 'frozen', commit.slice(0, 12));
  if (!fs.existsSync(dir)) {
    // Remove older frozen copies (their runs are over: one frozen run at a time).
    for (const old of fs.existsSync(path.dirname(dir)) ? fs.readdirSync(path.dirname(dir)) : []) {
      git(['worktree', 'remove', '--force', path.join(path.dirname(dir), old)]);
    }
    git(['worktree', 'prune']);
    const r = git(['worktree', 'add', '--detach', dir, commit]);
    if (r.status !== 0) throw new Error(`git worktree add failed:\n${r.stderr}`);
    fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(dir, 'node_modules'), 'dir');
  }
  return dir;
}

function run(script: string, args: string[]): void {
  const previous = fs.existsSync(STATE) ? (JSON.parse(fs.readFileSync(STATE, 'utf8')) as State) : undefined;
  if (previous && alive(previous.pid) && previous.bootAt > bootTime() - 60_000) {
    throw new Error(`A frozen run is still going (pid ${previous.pid}, ${previous.script}); see npm run test:status`);
  }
  const commit = git(['rev-parse', 'HEAD']).stdout.trim();
  const dirty = git(['status', '--porcelain', '--untracked-files=no']).stdout.trim() !== '';
  const dir = freeze(commit);
  fs.mkdirSync(path.join(CACHE, 'logs'), { recursive: true });
  const stamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-');
  const log = path.join(CACHE, 'logs', `${stamp}-${script.replace(/[^\w-]/g, '_')}.log`);
  const out = fs.createWriteStream(log);
  const say = (line: string) => {
    out.write(line + '\n');
    console.log(line);
  };
  const startedAt = Date.now();
  say(`START ${clock()} commit ${commit.slice(0, 7)}${dirty ? ' (uncommitted changes are not in this run)' : ''}: npm run ${script} ${args.join(' ')}`);
  const child = spawn('npm', ['run', script, ...(args.length ? ['--', ...args] : [])], {
    cwd: dir,
    env: { ...process.env, BRIDGE_RUN_RECORD: path.join(CACHE, 'runs.jsonl') },
  });
  const state: State = { pid: process.pid, script, args, commit, dirty, log, startedAt, bootAt: bootTime() };
  fs.writeFileSync(STATE, JSON.stringify(state, null, 2));
  child.stdout.on('data', (d: Buffer) => (out.write(d), process.stdout.write(d)));
  child.stderr.on('data', (d: Buffer) => (out.write(d), process.stderr.write(d)));
  const end = (how: string, code: number) => {
    say(`EXIT ${code} ${clock()} after ${duration((Date.now() - startedAt) / 1000)} (${how})`);
    out.end(() => process.exit(code));
  };
  child.on('close', (code, signal) => end(signal ? `stopped by ${signal}` : 'finished', code ?? 1));
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.on(sig, () => (child.kill(sig), end(`stopped by ${sig}`, 130)));
}

function status(): void {
  if (!fs.existsSync(STATE)) {
    console.log('No frozen run yet.');
    return;
  }
  const s = JSON.parse(fs.readFileSync(STATE, 'utf8')) as State;
  const log = fs.existsSync(s.log) ? fs.readFileSync(s.log, 'utf8') : '';
  const exit = /^EXIT (\d+) .*$/m.exec(log);
  const restarted = bootTime() > s.bootAt + 60_000;
  const state = exit
    ? `finished: ${exit[0]}`
    : restarted
      ? `DIED: the machine restarted ${duration((Date.now() - bootTime()) / 1000)} ago, after the run started; re-run it (add --resume for test:acceptance)`
      : alive(s.pid)
        ? 'still running'
        : 'DIED: its process is gone and the log has no EXIT line; re-run it (add --resume for test:acceptance)';
  console.log(`npm run ${s.script} ${s.args.join(' ')}`);
  console.log(`commit ${s.commit.slice(0, 7)}${s.dirty ? ' (the checkout had uncommitted changes)' : ''}, started ${new Date(s.startedAt).toISOString().slice(11, 19)} UTC, ${duration((Date.now() - s.startedAt) / 1000)} ago`);
  console.log(`state: ${state}`);
  console.log(`log: ${path.relative(REPO, s.log)}; last lines:`);
  console.log(log.trimEnd().split('\n').slice(-5).map((l) => `  ${l}`).join('\n'));
  console.log(failureReport(log, 'Failing so far'));
}

const [cmd, script, ...args] = process.argv.slice(2);
if (cmd === 'run' && script) run(script, args);
else if (cmd === 'status') status();
else throw new Error('Usage: tsx tools/test-frozen.ts run <npm script> [args…] | status');
