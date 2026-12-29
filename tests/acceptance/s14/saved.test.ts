// S14 logic: nothing you've built is lost or moved (AC-S14-06). Contract: ./support.ts. A free build is at
// bridge-game.progress levels[<level ID>].last; no version change.
import { describe, expect, it } from 'vitest';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import stone from '../../../src/levels/world/stone-arch.json';
import { SandboxStore } from '../../../src/sandbox/store';
import { PROGRESS_KEY } from '../../../src/storage/progress';
import { newGame, newProgress, openSave, stored, type M22Game } from '../m22/support/game';
import { createSave, FIRST, reference, STONE } from '../m22/support/saves';
import { Memory } from '../s01/fixtures';
import { openSite } from './support';
import { ALL_MATERIALS, SITE_ROWS } from './table';

const OLD = { schemaVersion: 1 as const, joints: [{ id: 'j1', x: 1, y: 1 }], members: [{ id: 'm1', a: 'A1', b: 'j1', material: 'wood' as const }] };
const CORRUPT = PROGRESS_KEY + '.corrupt';
const CURRENT = { stars: 0, hints: 0, best: null, last: OLD };
const levelsIn = (memory: Memory) => JSON.parse(memory.data.get(PROGRESS_KEY)!).levels as Record<string, { last: unknown }>;
const sandboxKeys = (memory: Memory) => Object.fromEntries([...memory.data].filter(([k]) => k.startsWith('bridge-game.sandbox.')));
/** A different small bridge for each site. Revised 2026-12-29 (the user agreed): the wood piece stays within its 2 m. */
const build = (game: M22Game, i: number) =>
  expect(game.editor.addMember({ x: 0, y: 0 }, { x: 1, y: 0.15 * (i + 1) }, 'wood').ok, 'fixture check').toBe(true);
function fiveBuilt() {
  const memory = new Memory();
  const game = newGame(memory);
  for (const [i, row] of SITE_ROWS.entries()) {
    openSite(game, row.id);
    build(game, i);
  }
  return memory;
}

describe('your free builds', () => {
  it('AC-S14-06: today’s free build opens on Ravine as you left it, by every way in', () => {
    const memory = new Memory();
    memory.json(PROGRESS_KEY, { version: 1, levels: { sandbox: CURRENT } });
    const game = newGame(memory);
    openSite(game, 'sandbox');
    expect(game.editor.design).toEqual(OLD);
    for (const open of [() => game.openSandbox(), () => game.navigate('build', { kind: 'sandbox' })]) {
      game.navigate('menu');
      open();
      expect([game.level.id, game.editor.design]).toEqual(['sandbox', OLD]);
    }
    for (const row of SITE_ROWS.slice(1)) {
      openSite(game, row.id);
      expect(game.editor.design.members, row.name).toEqual([]);
    }
  });

  it('AC-S14-06: the sandbox place takes a site', () => {
    const game = newGame(new Memory());
    game.navigate('build', { kind: 'sandbox', site: 'sandbox:wide' } as never);
    expect(game.level.id).toBe('sandbox:wide');
  });

  it('AC-S14-06: each site keeps its own free build across a reload, at its own record', () => {
    const memory = fiveBuilt();
    expect(JSON.parse(memory.data.get(PROGRESS_KEY)!).version).toBe(1);
    const saved = levelsIn(memory);
    const designs = SITE_ROWS.map((row) => JSON.stringify(saved[row.id].last));
    // Revised 2026-12-29 (the user agreed: the first site is Ravine, and there are six sites).
    expect(new Set(designs).size, 'six different bridges').toBe(6);
    const reloaded = newGame(memory);
    for (const [i, row] of SITE_ROWS.entries()) {
      openSite(reloaded, row.id);
      expect(reloaded.editor.design, row.name).toEqual(JSON.parse(designs[i]));
    }
  });

  for (const [i, row] of SITE_ROWS.entries()) {
    it(`AC-S14-06: an edit on ${row.name} leaves the other five records byte for byte the same`, () => {
      const memory = fiveBuilt();
      const others = () => SITE_ROWS.filter((r) => r !== row).map((r) => JSON.stringify(levelsIn(memory)[r.id]));
      const before = others();
      const own = JSON.stringify(levelsIn(memory)[row.id]);
      const game = newGame(memory);
      openSite(game, row.id);
      build(game, i + 5);
      expect(JSON.stringify(levelsIn(memory)[row.id]), 'the edit was saved').not.toBe(own);
      expect(others()).toEqual(before);
    });
  }

  for (const [what, bad] of [
    ['can’t be read', 'nonsense'],
    ['doesn’t fit its site', { schemaVersion: 1, joints: [{ id: 'j1', x: 1, y: 0 }], members: [{ id: 'm1', a: 'P9', b: 'j1', material: 'road' }] }],
  ] as const) {
    it(`AC-S14-06: a free build that ${what} empties that site only, and its text is copied first`, () => {
      const memory = fiveBuilt();
      const data = JSON.parse(memory.data.get(PROGRESS_KEY)!);
      data.levels['sandbox:river'].last = bad;
      const damaged = JSON.stringify(data);
      memory.data.set(PROGRESS_KEY, damaged);
      const game = newGame(memory);
      openSite(game, 'sandbox:river');
      expect(game.editor.design.members).toEqual([]);
      build(game, 7);
      expect(memory.data.get(CORRUPT), 'copied before anything overwrote it').toBe(damaged);
      for (const row of SITE_ROWS.filter((r) => r.id !== 'sandbox:river')) {
        openSite(game, row.id);
        expect(game.editor.design, row.name).toEqual(data.levels[row.id].last);
      }
    });
  }

  it('AC-S14-06: a game that doesn’t know the new sites keeps their records and opens today’s free build', () => {
    const memory = fiveBuilt();
    const kept = levelsIn(memory);
    // Progress as today's version makes it: told of the campaign levels only.
    const older = newProgress(memory);
    expect(older.last('sandbox')).toEqual(kept.sandbox.last);
    older.saveLast('sandbox', OLD);
    for (const row of SITE_ROWS.slice(1)) expect(levelsIn(memory)[row.id], row.name).toEqual(kept[row.id]);
  });
});

describe('your saved bridges', () => {
  it('AC-S14-06: they open on the ground they were saved with, and listing and opening write nothing', () => {
    const memory = new Memory();
    const ids = [createSave(memory, { design: reference(FIRST) }), createSave(memory, { levelId: STONE, name: 'Stone' })];
    const before = sandboxKeys(memory);
    const game = newGame(memory);
    openSite(game, 'sandbox:wide');
    expect(game.sandboxStore!.load().saves).toHaveLength(2);
    for (const id of ids) {
      const { level } = stored(memory, id);
      openSave(game, id);
      expect([game.level.terrain, game.level.anchors, game.level.buildArea]).toEqual([level.terrain, level.anchors, level.buildArea]);
    }
    expect(sandboxKeys(memory)).toEqual(before);
  });

  it('AC-S14-06: an older free-build copy offers Stone when opened; the record changes only with your next edit', () => {
    const memory = new Memory();
    // As today's version wrote it: the free build's four materials.
    const made = new SandboxStore(memory, () => new Date('2026-12-28T00:00:00Z')).create({
      level: DEFAULT_LEVEL, packId: 'sandbox', name: 'Older copy', start: 'copy', design: OLD,
    });
    expect(made.ok).toBe(true);
    const id = made.ok ? made.id : '';
    const key = 'bridge-game.sandbox.save.' + id;
    const before = memory.data.get(key)!;
    expect(JSON.parse(before).rules.materials, 'fixture check').toEqual(['road', 'wood', 'steel', 'cable']);
    const game = newGame(memory);
    openSave(game, id);
    expect([...game.level.materials].sort()).toEqual([...ALL_MATERIALS].sort());
    expect(game.editor.design).toEqual(OLD);
    expect(memory.data.get(key)).toBe(before);
    expect(game.editor.addMember({ x: 0, y: 0 }, { x: 1, y: 0 }, 'masonry').ok).toBe(true);
    expect(JSON.parse(memory.data.get(key)!).rules.materials).toEqual(ALL_MATERIALS);
  });

  // Added 2026-12-29 (the user renamed the first site).
  it('AC-S14-06: an older bridge from the first site is listed as "Ravine", and its record is untouched', () => {
    const memory = new Memory();
    const made = new SandboxStore(memory, () => new Date('2026-12-28T00:00:00Z')).create({
      level: { ...DEFAULT_LEVEL, name: 'Sandbox' }, packId: 'sandbox', name: 'Older copy', start: 'copy', design: OLD,
    });
    expect(made.ok).toBe(true);
    const before = sandboxKeys(memory);
    expect(newGame(memory).sandboxStore!.load().saves).toMatchObject([{ name: 'Older copy', levelName: 'Ravine' }]);
    expect(sandboxKeys(memory)).toEqual(before);
  });

  it('AC-S14-06: a remix of a campaign level keeps the materials it was saved with', () => {
    const memory = new Memory();
    const plain = createSave(memory, { design: reference(FIRST) });
    const level = loadLevel(stone);
    const world = new SandboxStore(memory, () => new Date('2026-12-28T00:00:00Z')).create({
      level, packId: level.pack!, name: 'Arch remix', start: 'empty', design: { schemaVersion: 1, joints: [], members: [] },
    });
    expect(world.ok).toBe(true);
    const game = newGame(memory);
    for (const id of [plain, world.ok ? world.id : '']) {
      const saved = stored(memory, id).rules.materials;
      openSave(game, id);
      expect(game.level.materials).toEqual(saved);
      expect(game.editor.addMember({ x: 0, y: 0 }, { x: 1, y: 0.5 }, 'wood').ok).toBe(true);
      expect(stored(memory, id).rules.materials).toEqual(saved);
    }
    expect(stored(memory, plain).rules.materials, 'fixture check: no Stone on First crossing').not.toContain('masonry');
  });
});
