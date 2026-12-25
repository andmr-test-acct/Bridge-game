// AC-S3-07: the engine stays DOM-free and the sandbox stays out of ui, render and physics. "PR A changes nothing in ui,
// render, replay, game.ts or storage" is a check on the pull request's diff, for review; "behind if (this.events)" is
// proven by AC-S3-01.
import fs from 'node:fs';
import path from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../../support/repo';

const eslint = new ESLint({ cwd: REPO_ROOT });
async function rules(file: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: path.join(REPO_ROOT, file) });
  return result.messages.map((m) => m.ruleId ?? m.message);
}

describe('AC-S3-07', () => {
  it.each(['physics/dynamic/simulation', 'physics/events/engine', 'ui/screens', 'render/camera'])('AC-S3-07: ESLint stops src/sandbox importing %s', async (target) => {
    expect(await rules('src/sandbox/probe.ts', `export * from '../${target}';\n`)).toContain('no-restricted-imports');
  });

  it('AC-S3-07: the sandbox may still import core and levels, and browser globals are still banned there', async () => {
    expect(await rules('src/sandbox/probe.ts', "export * from '../core/design';\nexport * from '../levels/packs';\n")).toEqual([]);
    expect(await rules('src/sandbox/probe.ts', 'export const t = () => document.title;\n')).toContain('no-restricted-globals');
  });

  it.each(['src/physics/events/probe.ts', 'src/core/event-plan.ts'])('AC-S3-07: %s may not use the DOM or import ui or render', async (file) => {
    expect(await rules(file, 'export const t = () => document.title;\n')).toContain('no-restricted-globals');
    expect(await rules(file, "export * from '../../ui/screens';\n")).toContain('no-restricted-imports');
  });

  it('AC-S3-07: the engine and the plan exist and lint clean', async () => {
    const files = ['src/core/event-plan.ts', ...fs.readdirSync(path.join(REPO_ROOT, 'src/physics/events')).map((f) => `src/physics/events/${f}`)];
    expect(files.length).toBeGreaterThanOrEqual(2);
    for (const file of files) expect(await rules(file, fs.readFileSync(path.join(REPO_ROOT, file), 'utf8')), file).toEqual([]);
  });
});
