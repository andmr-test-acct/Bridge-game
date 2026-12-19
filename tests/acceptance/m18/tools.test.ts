// M18a1 acceptance: the tools by pack (AC-M18-07).
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a1) "Tools"; AC-M18-07):
//   tools/lib/levels.ts: loadEntries({ pack?, allPacks?, dir?, level? }): files are found in src/levels and its sub-folders;
//     entries are numbered from 1 within each pack; `level` finds a level in any pack; the default is the main pack;
//     an unknown pack throws UsageError('no pack with the id "<id>"').
//   validate-levels, lessons and optimize-level take --pack <id> and --all-packs; with neither they work on the main pack and
//     print what they print today. An unknown pack: exit 2 with `no pack with the id "<id>"`.
// Not testable in M18a1 (the shipped world pack has no levels): "--pack world" numbering through the CLI ("Level 1 (<id>)") and
// `lessons --pack world`; the library tests below cover the numbering with the fixture pack, and M18a2's tests the CLI.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { clearPackOverrides, withFixturePack } from './support/m18-node';
import { npmScript } from '../../support/validation';
import { REPO_ROOT } from '../../support/repo';

afterEach(() => clearPackOverrides());

/** The timing in the summary line ("(15.8 s)") differs between runs. */
const stable = (s: string) => s.replace(/\(\d+(\.\d+)? s\)/g, '(T s)');

describe('AC-M18-07: loadEntries by pack', () => {
  it('AC-M18-07: the default is the main pack (ten levels, numbered 1 to 10); pack "world" is numbered from 1 within the pack', async () => {
    const { tools } = await withFixturePack();
    const def = tools.loadEntries({});
    expect(def.map((e) => e.index)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(def.map((e) => tools.idOf(e.raw))).not.toContain('world-fixture-1');
    const world = tools.loadEntries({ pack: 'world' });
    expect(world.map((e) => [e.index, tools.idOf(e.raw)])).toEqual([
      [1, 'world-fixture-1'],
      [2, 'world-fixture-2'],
    ]);
    expect(tools.loadEntries({ pack: 'main' }).map((e) => tools.idOf(e.raw))).toEqual(def.map((e) => tools.idOf(e.raw)));
  });

  it('AC-M18-07: allPacks lists main’s ten, then the second pack’s levels, numbering within each pack', async () => {
    const { tools } = await withFixturePack();
    const all = tools.loadEntries({ allPacks: true });
    expect(all.map((e) => e.index)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2]);
    expect(all.slice(10).map((e) => tools.idOf(e.raw))).toEqual(['world-fixture-1', 'world-fixture-2']);
  });

  it('AC-M18-07: --level finds a level in any pack, with no --pack', async () => {
    const { tools } = await withFixturePack();
    const found = tools.loadEntries({ level: 'world-fixture-2' });
    expect(found).toHaveLength(1);
    expect(tools.idOf(found[0].raw)).toBe('world-fixture-2');
    expect(tools.loadEntries({ level: 'first-crossing' })).toHaveLength(1);
  });

  it('AC-M18-07: an unknown pack is a usage error: no pack with the id "<id>"', async () => {
    const { tools } = await withFixturePack();
    expect(() => tools.loadEntries({ pack: 'nonesuch' })).toThrowError(/no pack with the id "nonesuch"/);
    try {
      tools.loadEntries({ pack: 'nonesuch' });
    } catch (e) {
      expect(e).toBeInstanceOf(tools.UsageError);
    }
  });

  it('AC-M18-07: --dir keeps working: a folder is one list, numbered by file name', async () => {
    const { tools } = await withFixturePack();
    // Revised 2026-12-19 (a test-defect fix, the user agreed): tests/fixtures/m18 now holds M18a2's files too, so list a folder of just the two.
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'm18-dir-'));
    for (const f of ['world-fixture-1.json', 'world-fixture-2.json']) fs.copyFileSync(path.join(REPO_ROOT, 'tests/fixtures/m18', f), path.join(dir, f));
    const entries = tools.loadEntries({ dir });
    expect(entries.map((e) => e.index)).toEqual([1, 2]);
    expect(entries.map((e) => tools.idOf(e.raw))).toEqual(['world-fixture-1', 'world-fixture-2']);
  });
});

describe('AC-M18-07: the command-line tools', () => {
  it('AC-M18-07: validate-levels: with no pack flag and with --pack main, the same report (the default stays main); --all-packs checks the level too', () => {
    const none = npmScript('validate-levels', ['--level', 'first-crossing']);
    const main = npmScript('validate-levels', ['--pack', 'main', '--level', 'first-crossing']);
    const all = npmScript('validate-levels', ['--all-packs', '--level', 'first-crossing']);
    expect(none.status, none.stderr).toBe(0);
    expect(none.stdout, 'fixture check: the report is for First crossing').toContain('Level 1, First crossing (first-crossing)');
    expect(main.status, main.stderr).toBe(0);
    expect(stable(main.stdout)).toBe(stable(none.stdout));
    expect(all.status, all.stderr).toBe(0);
    expect(all.stdout).toContain('(first-crossing)');
    expect(all.stdout).not.toMatch(/more than one pack|doesn't match the pack/);
  });

  it('AC-M18-07: lessons: the default table and --pack main are the same', () => {
    const none = npmScript('lessons', ['first-crossing']);
    const main = npmScript('lessons', ['--pack', 'main', 'first-crossing']);
    expect(none.status, none.stderr).toBe(0);
    expect(none.stdout).toContain('First crossing');
    expect(main.status, main.stderr).toBe(0);
    expect(main.stdout).toBe(none.stdout);
  });

  it('AC-M18-07: optimize-level: --pack main gives the default result (a short seeded run)', () => {
    const none = npmScript('optimize-level', ['first-crossing', '--seed', '1', '--steps', '5']);
    const main = npmScript('optimize-level', ['first-crossing', '--pack', 'main', '--seed', '1', '--steps', '5']);
    expect(none.status, none.stderr).toBe(0);
    expect(none.stdout).toContain('Level 1 (first-crossing)');
    expect(main.status, main.stderr).toBe(0);
    expect(main.stdout).toBe(none.stdout);
  });

  for (const [tool, args] of [
    ['validate-levels', ['--pack', 'nonesuch']],
    ['lessons', ['--pack', 'nonesuch']],
    ['optimize-level', ['--all', '--pack', 'nonesuch', '--check']],
  ] as const) {
    it(`AC-M18-07: ${tool} --pack nonesuch: exit 2 with no pack with the id "nonesuch"`, () => {
      const r = npmScript(tool, [...args]);
      expect(r.status, r.stdout + r.stderr).toBe(2);
      expect(r.stderr).toContain('no pack with the id "nonesuch"');
    });
  }
});
