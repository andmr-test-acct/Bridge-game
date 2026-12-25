// Builds the game as it was before this slice (the merge base with origin/main, or S3_BASE_SHA), so AC-S3-09 can
// compare ordinary drawing pixel for pixel on the same machine. CI checks out one commit only, so the history is
// fetched when it is missing. The build goes under .test-cache/ and is reused for the same revision.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, run } from '../../support/repo';

function must(command: string, args: string[]): string {
  const r = run(command, args);
  if (r.code !== 0) throw new Error(`${command} ${args.join(' ')} failed:\n${r.output.slice(-2000)}`);
  return r.stdout.trim();
}

export function baseRevision(): string {
  if (process.env.S3_BASE_SHA) return must('git', ['rev-parse', process.env.S3_BASE_SHA]);
  const mergeBase = () => run('git', ['merge-base', 'origin/main', 'HEAD']);
  let found = mergeBase();
  // A shallow checkout: fetch main's history, then (if still cut off) this commit's too.
  const extra = [[], ['HEAD']];
  for (let i = 0; found.code !== 0 && i < extra.length; i++) {
    const shallow = must('git', ['rev-parse', '--is-shallow-repository']) === 'true';
    const refs = ['+refs/heads/main:refs/remotes/origin/main', ...extra[i].map((r) => must('git', ['rev-parse', r]))];
    must('git', ['fetch', '--no-tags', ...(shallow ? ['--unshallow'] : []), 'origin', ...refs]);
    found = mergeBase();
  }
  if (found.code !== 0) throw new Error(`No merge base with origin/main; set S3_BASE_SHA.\n${found.output}`);
  return found.stdout.trim();
}

/** The test build (window.__bridgeTest) of the base revision: its directory. */
export function buildBaseTest(sha: string): string {
  const dir = path.join(REPO_ROOT, '.test-cache', 's03-base', sha);
  const out = path.join(dir, 'dist-test');
  if (fs.existsSync(path.join(out, 'index.html'))) return out;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  must('git', ['archive', '-o', path.join(dir, 'base.tar'), sha]);
  must('tar', ['-xf', path.join(dir, 'base.tar'), '-C', dir]);
  const sameLock = fs.readFileSync(path.join(dir, 'package-lock.json'), 'utf8') === fs.readFileSync(path.join(REPO_ROOT, 'package-lock.json'), 'utf8');
  if (sameLock) fs.symlinkSync(fs.realpathSync(path.join(REPO_ROOT, 'node_modules')), path.join(dir, 'node_modules'));
  must('npm', sameLock ? ['--prefix', dir, 'run', 'build:test'] : ['--prefix', dir, 'ci', '--prefer-offline', '--no-audit', '--no-fund']);
  if (!sameLock) must('npm', ['--prefix', dir, 'run', 'build:test']);
  return out;
}
