// M18a1 acceptance: the pack registry (AC-M18-01).
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a1)):
//   src/levels/packs.ts exports PACKS ([main, world]), ALL_LEVELS (main's ten, then world's), packOf(levelId): PackDef | null.
//   PackDef = { id, title, raw, levels, opensWhen: { starsInPack, count } | null, toolbar }.
//   src/levels/index.ts: LEVELS and BUNDLED_LEVEL_JSON stay the ten main levels. src/levels/world/index.ts: WORLD_LEVEL_JSON.
//   tools/lib/levels.ts exports packProblems(packs = PACKS): string[] (an assumption, see the report): the problems that
//   `validate-levels --all-packs` prints for the packs' IDs and `pack` fields, word for word as AC-M18-01 gives them.
//   Test builds and Vitest read globalThis.__bridgePackOverrides (a pack's raw levels by pack id) when src/levels/packs.ts loads.
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { BUNDLED_LEVEL_JSON, LEVELS } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { ALL_LEVELS, PACKS, packOf } from '../../../src/levels/packs';
import { PLAN_IDS, PLAN } from '../../support/m11';
import { REPO_ROOT } from '../../support/repo';
import { clearPackOverrides, withFixturePack } from '../../support/m18-node';
import { fixtureLevels } from '../../support/m18-packs';

afterEach(() => clearPackOverrides());

describe('AC-M18-01: a pack registry beside the main ten', () => {
  it('AC-M18-01: LEVELS and BUNDLED_LEVEL_JSON hold exactly the ten main levels, in today’s order', () => {
    expect(LEVELS.map((l) => l.id)).toEqual(PLAN_IDS);
    expect(LEVELS.map((l) => l.name)).toEqual(PLAN.map((p) => p.name));
    expect(BUNDLED_LEVEL_JSON.map((r) => (r as { id: string }).id)).toEqual(PLAN_IDS);
  });

  it('AC-M18-01: PACKS is [main, world] with the titles, open rules and toolbars of the Conventions', () => {
    expect(PACKS.map((p) => p.id)).toEqual(['main', 'world']);
    const [main, world] = PACKS;
    expect(main).toMatchObject({ id: 'main', title: 'First bridges', opensWhen: null, toolbar: 'all-materials' });
    expect(world).toMatchObject({ id: 'world', title: 'Bridges of the world', opensWhen: { starsInPack: 'main', count: 8 }, toolbar: 'own-materials' });
    expect(main.levels).toHaveLength(10);
    expect(main.raw.map((r) => (r as { id: string }).id)).toEqual(PLAN_IDS);
    expect(world.raw).toHaveLength(WORLD_LEVEL_JSON.length);
    expect(world.levels).toHaveLength(WORLD_LEVEL_JSON.length);
  });

  it('AC-M18-01: ALL_LEVELS is main’s ten followed by the other packs’ levels; ALL_LEVELS[i] === LEVELS[i] for i = 0 to 9', () => {
    expect(ALL_LEVELS).toHaveLength(PACKS.reduce((n, p) => n + p.levels.length, 0));
    for (let i = 0; i < 10; i++) expect(ALL_LEVELS[i], `index ${i}`).toBe(LEVELS[i]);
    expect(ALL_LEVELS.slice(10).map((l) => l.id)).toEqual(PACKS[1].levels.map((l) => l.id));
  });

  it('AC-M18-01: packOf gives the pack a level is listed in, and null for an unknown ID', () => {
    for (const l of LEVELS) expect(packOf(l.id)?.id, l.id).toBe('main');
    for (const l of PACKS[1].levels) expect(packOf(l.id)?.id, l.id).toBe('world');
    expect(packOf('no-such-level')).toBeNull();
    expect(packOf('')).toBeNull();
  });

  it('AC-M18-01: every level’s JSON `pack` equals its pack’s id, and IDs are unique across every pack', () => {
    for (const p of PACKS) for (const raw of p.raw) expect((raw as { pack?: string }).pack, `${(raw as { id: string }).id} in ${p.id}`).toBe(p.id);
    for (const p of PACKS) for (const l of p.levels) expect(l.pack ?? 'main', l.id).toBe(p.id);
    const ids = PACKS.flatMap((p) => p.levels.map((l) => l.id));
    expect(new Set(ids).size, `IDs: ${ids.join(', ')}`).toBe(ids.length);
  });

  it('AC-M18-01: with the fixture pack, ALL_LEVELS is the ten, then world-fixture-1 and 2, and packOf finds them', async () => {
    const { packs } = await withFixturePack();
    expect(packs.PACKS.map((p) => p.id)).toEqual(['main', 'world']);
    expect(packs.ALL_LEVELS.slice(10).map((l) => l.id)).toEqual(['world-fixture-1', 'world-fixture-2']);
    expect(packs.ALL_LEVELS).toHaveLength(12);
    expect(packs.packOf('world-fixture-2')?.id).toBe('world');
    expect(packs.packOf('first-crossing')?.id).toBe('main');
    expect(packs.PACKS[1].levels.map((l) => l.pack)).toEqual(['world', 'world']);
  });

  it('AC-M18-01: a pack with no levels is registered (the world pack can be emptied by the override)', async () => {
    const { packs } = await withFixturePack([]);
    expect(packs.PACKS.map((p) => p.id)).toEqual(['main', 'world']);
    expect(packs.PACKS[1].levels).toHaveLength(0);
    expect(packs.ALL_LEVELS).toHaveLength(10);
  });
});

describe('AC-M18-01: the checks `validate-levels --all-packs` makes (packProblems)', () => {
  it('AC-M18-01: the shipped packs have no problems', async () => {
    const { tools } = await withFixturePack(); // world = the two fixture levels, so the check has a second pack to look at
    expect(tools.packProblems()).toEqual([]);
  });

  it('AC-M18-01: a level ID used in two packs: `id: "<id>" is used in more than one pack (<pack>, <pack>)`', async () => {
    const dup = { ...fixtureLevels()[0], id: 'first-crossing' }; // pack "world" but main's ID
    const { tools } = await withFixturePack([dup]);
    const problems = tools.packProblems();
    expect(problems.some((p) => p.includes('id: "first-crossing" is used in more than one pack (main, world)')), problems.join(' | ')).toBe(true);
  });

  it('AC-M18-01: a level whose `pack` differs from the pack it’s listed in: `pack: "<value>" doesn’t match the pack it’s listed in ("<id>")`', async () => {
    const stray = { ...fixtureLevels()[0], pack: 'main' }; // listed in world, says main
    const { tools } = await withFixturePack([stray]);
    const problems = tools.packProblems();
    // "<id>" is the id of the pack the level is listed in (agreed 2026-12-18).
    expect(problems.some((p) => p.includes('pack: "main" doesn\'t match the pack it\'s listed in ("world")')), problems.join(' | ')).toBe(true);
    expect(problems.some((p) => p.includes('("world-fixture-1")'))).toBe(false);
  });

  it('AC-M18-01: the ID check runs on every validate-levels run, not only --all-packs (source-level: the tool calls packProblems unconditionally)', () => {
    const src = fs.readFileSync(path.join(REPO_ROOT, 'tools/validate-levels.ts'), 'utf8');
    expect(src, 'the tool calls packProblems').toMatch(/packProblems\(/);
    const lines = src.split('\n');
    const at = lines.findIndex((l) => /packProblems\(/.test(l));
    expect(lines[at], 'not on a line guarded by the all-packs flag').not.toMatch(/all-?packs|allPacks/i);
    expect(lines[at - 1] ?? '', 'not directly under an if on the all-packs flag').not.toMatch(/if\s*\(.*(all-?packs|allPacks)/i);
  });
});
