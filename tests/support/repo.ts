// Shared helpers for tests that run project scripts and inspect build output.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Build outputs (REQUIREMENTS §14.3). */
export const OUTPUTS = {
  /** `npm run build`: production static site, no test hook. */
  prod: path.join(REPO_ROOT, 'dist'),
  /** `npm run build:single`: the one-file game, no test hook. */
  singleDir: path.join(REPO_ROOT, 'dist-single'),
  singleFile: path.join(REPO_ROOT, 'dist-single', 'bridge-game.html'),
  /** `npm run build:test`: static site with `window.__bridgeTest` exposed. */
  test: path.join(REPO_ROOT, 'dist-test'),
} as const;

export interface RunResult {
  code: number;
  stdout: string;
  stderr: string;
  /** stdout + stderr, for assertion messages. */
  output: string;
}

/** Run a command synchronously from the repo root. */
export function run(command: string, args: string[], timeoutMs = 300_000): RunResult {
  const r = spawnSync(command, args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: timeoutMs,
    env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' },
  });
  const stdout = r.stdout ?? '';
  const stderr = (r.stderr ?? '') + (r.error ? `\n${String(r.error)}` : '');
  return { code: r.status ?? 1, stdout, stderr, output: `${stdout}\n${stderr}` };
}

/** Run an npm script, e.g. runScript('build'). */
export function runScript(name: string, args: string[] = [], timeoutMs?: number): RunResult {
  return run('npm', ['run', '--silent', name, ...(args.length ? ['--', ...args] : [])], timeoutMs);
}

/** Run a TypeScript CLI in tools/ through tsx. */
export function runTool(tool: string, args: string[], timeoutMs?: number): RunResult {
  return run(path.join(REPO_ROOT, 'node_modules', '.bin', 'tsx'), [path.join(REPO_ROOT, 'tools', tool), ...args], timeoutMs);
}

/** Last N lines of a long output, for readable failure messages. */
export function tail(text: string, lines = 40): string {
  return text.trim().split('\n').slice(-lines).join('\n');
}
