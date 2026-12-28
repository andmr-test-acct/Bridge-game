// `tools/run-acceptance.ts --shard i/n` (AC-M10-15, revised 2026-12-28: M23 runs as three CI jobs).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { runTool, tail } from '../../support/repo';

/** Runs the tool on a throwaway milestone with one logic file and one browser file; only the commands it starts matter. */
function shard(value: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shard-'));
  const file = path.join(dir, 'milestones.json');
  fs.writeFileSync(file, JSON.stringify({ milestones: { M90: 'done' } }));
  fs.mkdirSync(path.join(dir, 'm90'));
  fs.writeFileSync(path.join(dir, 'm90/a.test.ts'), '');
  fs.writeFileSync(path.join(dir, 'm90/a.spec.ts'), '');
  return runTool('run-acceptance.ts', ['--milestones', file, '--root', dir, '--shard', value], 60_000);
}

/** The line that announces a runner's command. */
const command = (output: string, runner: string) => output.split('\n').find((l) => l.includes(`$ ${runner} `)) ?? '';

describe('run-acceptance --shard', () => {
  it('passes --shard=i/n to both Vitest and Playwright', { timeout: 90_000 }, () => {
    const r = shard('2/3');
    expect(command(r.output, 'vitest'), tail(r.output)).toContain('--shard=2/3');
    expect(command(r.output, 'playwright'), tail(r.output)).toContain('--shard=2/3');
  });

  it.each(['0/3', '4/3', '2', 'a/b'])('rejects the bad value %s before running anything', { timeout: 90_000 }, (value) => {
    const r = shard(value);
    expect(r.code).not.toBe(0);
    expect(r.output).toMatch(/shard/i);
    expect(r.output, tail(r.output)).not.toMatch(/unknown option/i);
    expect(r.output).not.toMatch(/\$ (vitest|playwright) /);
  });
});
