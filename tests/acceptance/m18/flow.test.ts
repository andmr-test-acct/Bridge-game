// M18a1 acceptance: Next, titles and the unlock moment (AC-M18-03), with the fixture pack (integration style, no browser).
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a1)):
//   src/game.ts: Place { kind: 'level', index } indexes ALL_LEVELS; levelList() lists every pack's levels in display order
//     (main first), each entry with today's fields plus `pack` and `number` (from 1 within its pack);
//     ResultInfo.packOpened: the title of a pack this result opened, else null; canGoNext is true only when the next entry of
//     ALL_LEVELS is in the same pack and open; openLevel(i) on a level of a closed pack does nothing.
//   src/ui/level-title.ts: levelTitle(place, level, ALL_LEVELS) numbers within a pack.
// The fixture pack (world-fixture-1, world-fixture-2: copies of First crossing) replaces the world pack's levels through
// globalThis.__bridgePackOverrides (tests/support/m18-node.ts). Runs use each level's own reference design, read at run time.
import { afterEach, describe, expect, it } from 'vitest';
import type { Game } from '../../../src/game';
import { clearPackOverrides, memoryStorage, withFixturePack } from '../../support/m18-node';
import { PLAN_IDS } from '../../support/m11';
import { WORLD_TITLE } from '../../support/m18-packs';
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../support/repo';

afterEach(() => clearPackOverrides());

const save = (name: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/progress', `${name}.json`), 'utf8');

async function start(name: string | null) {
  const m = await withFixturePack();
  const store = memoryStorage(name ? save(name) : undefined);
  const progress = new m.progress.Progress(store, m.packs.ALL_LEVELS.map((l) => l.id));
  const game = new m.game.Game(undefined, progress);
  return { ...m, game, progress, store };
}

/** Run the current test to its end, as the app's frame loop does (tests/integration/game-loop.test.ts). */
function runToEnd(game: Game) {
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  return game.result!;
}

/** Open the level at `index` of ALL_LEVELS and run its reference design. */
function passIndex(game: Game, index: number, levels: readonly { reference?: unknown }[]) {
  game.navigate('levels');
  game.openLevel(index);
  expect(game.screen, `level ${index} opened`).toBe('build');
  game.editor.loadDesign(JSON.stringify(levels[index].reference));
  return runToEnd(game);
}

describe('AC-M18-03: levelList, titles and opening', () => {
  it('AC-M18-03: levelList lists main’s ten first (numbers 1 to 10), then the second pack’s levels (numbers from 1), each with its pack', async () => {
    const { game } = await start('m18-stars-1-to-8');
    const list = game.levelList() as { id: string; pack: string; number: number; unlocked: boolean }[];
    expect(list.map((l) => l.id)).toEqual([...PLAN_IDS, 'world-fixture-1', 'world-fixture-2']);
    expect(list.map((l) => l.pack)).toEqual([...Array(10).fill('main'), 'world', 'world']);
    expect(list.map((l) => l.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2]);
    expect(list.slice(10).map((l) => l.unlocked), 'pack open: first level open, second needs a star on the first').toEqual([true, false]);
  });

  it('AC-M18-03: levelTitle gives "Level 1 · <name>" for the first level of the second pack, numbering within the pack', async () => {
    const { title, packs } = await start(null);
    const t = (index: number) => title.levelTitle({ kind: 'level', index }, packs.ALL_LEVELS[index], packs.ALL_LEVELS);
    expect(t(0)).toBe('Level 1 · First crossing');
    expect(t(9)).toBe('Level 10 · Last crossing');
    expect(t(10)).toBe(`Level 1 · ${packs.ALL_LEVELS[10].name}`);
    expect(t(11)).toBe(`Level 2 · ${packs.ALL_LEVELS[11].name}`);
    expect(packs.ALL_LEVELS[10].name, 'fixture check: the name is the fixture’s').toBe('Fixture bridge 1');
  });

  it('AC-M18-03: openLevel on a level of a closed pack does nothing (as for a locked main level); once the pack is open, it opens', async () => {
    const closed = await start('m18-stars-1-to-7');
    closed.game.navigate('levels');
    closed.game.openLevel(10);
    expect(closed.game.screen).toBe('levels');
    closed.game.openLevel(1); // a main level, open here: fixture check that openLevel works at all in this setup
    expect(closed.game.screen).toBe('build');
    const open = await start('m18-stars-1-to-8');
    open.game.navigate('levels');
    open.game.openLevel(10);
    expect(open.game.screen).toBe('build');
    expect(open.game.level.id).toBe('world-fixture-1');
    open.game.navigate('levels');
    open.game.openLevel(11); // no star on the first fixture level yet
    expect(open.game.screen).toBe('levels');
  });
});

describe('AC-M18-03: canGoNext stays inside a pack', () => {
  it('AC-M18-03: Last crossing never offers Next into the second pack, even when that pack is open', async () => {
    const { game, packs } = await start('m18-before-m18-all-ten');
    expect(packs.levelOpen('world-fixture-1', game.progress), 'fixture check: the pack is open').toBe(true);
    const r = passIndex(game, 9, packs.ALL_LEVELS);
    expect(r.passed, 'Last crossing’s reference passes').toBe(true);
    expect(r.canGoNext).toBe(false);
  });

  it('AC-M18-03: inside the fixture pack, Next goes to the next level of the pack; a pack’s last level offers no Next', async () => {
    const { game, packs } = await start('m18-stars-1-to-8');
    const first = passIndex(game, 10, packs.ALL_LEVELS);
    expect(first).toMatchObject({ passed: true, canGoNext: true });
    game.leaveResult('next');
    expect(game.level.id).toBe('world-fixture-2');
    game.editor.loadDesign(JSON.stringify(packs.ALL_LEVELS[11].reference));
    const last = runToEnd(game);
    expect(last.passed).toBe(true);
    expect(last.canGoNext, 'world-fixture-2 is the pack’s last level').toBe(false);
  });
});

describe('AC-M18-03: packOpened shows once, at the moment the pack opens', () => {
  it('AC-M18-03: a pass that raises the count from 7 to 8 sets packOpened to "Bridges of the world"; a replay and a later pass give null', async () => {
    const { game, packs, progress } = await start('m18-seven-without-first');
    expect(packs.packProgress(packs.PACKS[1], progress), 'fixture check: 7 of 8').toEqual({ have: 7, need: 8 });
    const first = passIndex(game, 0, packs.ALL_LEVELS);
    expect(first.passed).toBe(true);
    expect(first.packOpened).toBe(WORLD_TITLE);
    expect(packs.packProgress(packs.PACKS[1], progress)).toEqual({ have: 8, need: 8 });
    game.leaveResult('back');
    expect(runToEnd(game).packOpened, 'the same level again').toBeNull();
    const later = passIndex(game, 1, packs.ALL_LEVELS); // Wider gap, already starred in this save
    expect(later.passed).toBe(true);
    expect(later.packOpened, 'a later pass').toBeNull();
  });

  it('AC-M18-03: not when the save already had 8, not on a failed run, not on a result that earns no new star count', async () => {
    const { game, packs } = await start('m18-stars-1-to-8');
    expect(passIndex(game, 0, packs.ALL_LEVELS).packOpened, 'older save with 8').toBeNull();
    const fresh = await start('m18-seven-without-first');
    fresh.game.navigate('levels');
    fresh.game.openLevel(0);
    fresh.game.editor.loadDesign(JSON.stringify({ schemaVersion: 1, joints: [], members: [] }));
    const failed = runToEnd(fresh.game);
    expect(failed.passed, 'fixture check: an empty design fails').toBe(false);
    expect(failed.packOpened).toBeNull();
    expect(fresh.packs.packOpen(fresh.packs.PACKS[1], fresh.progress)).toBe(false);
  });

  it('AC-M18-03: not in the sandbox', async () => {
    const { game, packs, progress } = await start('m18-seven-without-first');
    game.openSandbox();
    expect(game.screen).toBe('build');
    const r = runToEnd(game);
    expect(r.packOpened).toBeNull();
    expect(packs.packOpen(packs.PACKS[1], progress), 'the sandbox starred nothing').toBe(false);
  });
});
