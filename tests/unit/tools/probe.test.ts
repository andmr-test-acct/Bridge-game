import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import firstCrossing from '../../../src/levels/l01.json';

const overLength = Array.from({ length: 8 }, (_, i) => ({
  id: `M${i + 5}`,
  material: 'wood',
  length: Math.sqrt(5),
  maxLength: 2,
}));
const warning = "Warning: A player can't build this design. These members are too long:";
const cost = 'Cost $1,994 of budget $2,750 (73%)';

function probe(...args: string[]): string {
  const result = spawnSync(process.execPath, ['--import', 'tsx', 'tools/probe.ts', 'first-crossing', ...args], {
    encoding: 'utf8',
    timeout: 3000,
  });
  expect(result.error).toBeUndefined();
  expect(result.status, result.stderr).toBe(0);
  return result.stdout;
}

describe('probe member length warning', () => {
  let tempDir: string;
  let designFile: string;

  beforeAll(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'bridge-probe-'));
    designFile = join(tempDir, 'design.json');
    const design = structuredClone(firstCrossing.reference);
    for (const joint of design.joints) {
      if (/^T[1-4]$/.test(joint.id)) joint.y = 2;
    }
    writeFileSync(designFile, JSON.stringify(design));
  });

  afterAll(() => {
    if (tempDir) rmSync(tempDir, { recursive: true, force: true });
  });

  it('preserves the reference text and reports an empty JSON array', () => {
    const output = probe('--margin');
    expect(output.split('\n').slice(0, 3)).toEqual([
      'Level first-crossing, design: reference',
      'Cost $1,821 of budget $2,750 (66%)',
      'Static worst case: stable',
    ]);
    expect(output).not.toContain(warning);
    expect(output).toContain('win (reached_goal)');
    expect(output).toContain('Margin: passes, robust');
    expect(JSON.parse(probe('--margin', '--json'))).toMatchObject({
      overLength: [],
      simulation: { outcome: 'win', reason: 'reached_goal' },
    });
  });

  it.each([
    { mode: 'default', options: [], top: 5 },
    { mode: '--top 1', options: ['--top', '1'], top: 1 },
  ])('lists every over-length member ($mode)', ({ options, top }) => {
    const args = ['--design', designFile, '--margin', ...options];
    const output = probe(...args);
    expect(output).toContain('win (reached_goal)');
    expect(output).toContain('Margin: passes, robust');
    const lines = output.split('\n');
    const costIndex = lines.indexOf(cost);
    expect(costIndex).toBe(1);
    expect(lines.slice(costIndex + 1, costIndex + 11)).toEqual([
      warning,
      ...overLength.map(({ id }) => `  ${id} (wood): 2.236 m (limit 2.000 m)`),
      'Static worst case: stable',
    ]);
    const report = JSON.parse(probe(...args, '--json'));
    expect(report.overLength).toEqual(overLength);
    expect(report.simulation).toMatchObject({ outcome: 'win', reason: 'reached_goal' });
    expect(report.margin).toMatchObject({ passes: true, robust: true });
    expect(report.static.members).toHaveLength(top);
  });
});
