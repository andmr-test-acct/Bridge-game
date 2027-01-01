// Runs `validate-levels` or `lessons` on the world pack once per test run and shares the result across test files (B-103).
// The result is kept in memory on the worker process: the acceptance config runs every file in one fork, and globalThis
// outlives the per-file isolation. So nothing carries over from an earlier run; with more forks, each just runs its own.
// A change to anything the tools read (src/, tools/ with its level files, the known designs, package.json) runs them again.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from './repo';
import { npmScript, type CliResult } from './validation';

const INPUTS = ['src', 'tools', 'tests/fixtures/known-designs', 'package.json'];

function inputsHash(): string {
  const hash = createHash('sha256');
  const add = (rel: string) => {
    const full = path.join(REPO_ROOT, rel);
    if (fs.statSync(full).isDirectory()) for (const name of fs.readdirSync(full).sort()) add(`${rel}/${name}`);
    else hash.update(`${rel}\0`).update(fs.readFileSync(full)).update('\0');
  };
  INPUTS.forEach(add);
  return hash.digest('hex');
}

const store = globalThis as typeof globalThis & { __bridgeWorldTools?: Map<string, CliResult> };

/** `npm run <script> -- --pack world`, reusing this run's result if nothing it reads has changed. */
export function worldPackScript(script: 'validate-levels' | 'lessons', timeoutMs: number): CliResult {
  const results = (store.__bridgeWorldTools ??= new Map());
  const key = `${script} ${inputsHash()}`;
  const shared = results.get(key);
  if (shared) return shared;
  const result = npmScript(script, ['--pack', 'world'], timeoutMs);
  // A run that was killed (timed out) has no status: don't share it.
  if (result.status !== null) results.set(key, result);
  return result;
}
