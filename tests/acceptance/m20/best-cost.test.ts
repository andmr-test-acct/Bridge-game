// M20b acceptance: your best cost and the next level's name, the logic halves (AC-M20-32 and 33).
//
// Contract (docs/acceptance/M20b-test-and-results.md, "Conventions (M20b)"):
//   src/scoring/best.ts exports `bestText(cost, assisted, before, after)`: the win panel's line about your best cost, or ''. `before` and
//   `after` are the saved best cost just before and just after this pass, or null.
//   `Game.nextLevelName` is the name on the Next button, or null when there's no Next button. It isn't in `ResultInfo` (AC-M8-21).
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { Game } from '../../../src/game';
import { ALL_LEVELS, PACKS } from '../../../src/levels/packs';
import { bestText } from '../../../src/scoring/best';
import { PROGRESS_KEY, Progress } from '../../../src/storage/progress';

type WithName = Game & { nextLevelName: string | null };
const ids = ALL_LEVELS.map((l) => l.id);
const MAIN = PACKS[0].levels.map((l) => l.id);
const WORLD = PACKS[1].levels.map((l) => l.id);

describe('AC-M20-32: the line about your best cost', () => {
  for (const [what, args, line] of [
    ['the first pass of your own', [2245, false, null, 2245], 'Your best so far'],
    ['cheaper than your best', [2245, false, 2640, 2245], 'New best! It was $2,640'],
    ['dearer than your best', [2410, false, 2245, 2245], 'Your best: $2,245'],
    ['the same as your best', [2245, false, 2245, 2245], 'The same as your best'],
    ['the same to the dollar, though a few cents cheaper', [2245.1, false, 2245.4, 2245.1], 'The same as your best'],
    ['with help, cheaper than your own best', [2100, true, 2245, 2245], 'Your best on your own: $2,245'],
    ['with help, dearer than your own best', [2400, true, 2245, 2245], 'Your best on your own: $2,245'],
    ['with help, and none of your own', [2100, true, null, null], ''],
    ['cheaper, but not saved, because it has fewer stars', [2100, false, 2245, 2245], ''],
    ['four figures and more', [28_176, false, 30_050, 28_176], 'New best! It was $30,050'],
  ] as const) {
    it(`AC-M20-32: ${what}: "${line}"`, () => {
      expect(bestText(...(args as unknown as [number, boolean, number | null, number | null]))).toBe(line);
    });
  }
});

/** A game with a star on each of these levels. */
function gameWith(starred: readonly string[]): WithName {
  const levels = Object.fromEntries(starred.map((id) => [id, { stars: 1, ownStars: 1, assistedStars: 0, hints: 0, best: null, last: null }]));
  const data = new Map([[PROGRESS_KEY, JSON.stringify({ version: 1, levels })]]);
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  return new Game(undefined, new Progress(storage, ids)) as WithName;
}
/** Test a level's reference design to its result, `helped` as if it had come from the solution. */
function pass(game: WithName, id: string, helped = false, change: (d: Design) => void = () => {}) {
  game.openLevel(ids.indexOf(id));
  expect(game.level.id, 'fixture check: the level is open').toBe(id);
  const design = structuredClone((ALL_LEVELS[ids.indexOf(id)] as unknown as { reference: Design }).reference);
  if (helped) design.origin = 'solution';
  change(design);
  game.editor.restore(design);
  game.startTest();
  for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  return game.result!;
}
/** The name is there exactly when Next is, and it's a level that's open. */
function expectHonest(game: WithName, where: string) {
  expect(game.nextLevelName !== null, `${where}: a name exactly when there's a Next button`).toBe(game.result!.canGoNext);
  if (game.nextLevelName === null) return;
  const named = game.levelList().filter((l) => l.name === game.nextLevelName);
  expect(named.length, `${where}: ${game.nextLevelName} is a level`).toBeGreaterThan(0);
  expect(named.every((l) => l.unlocked), `${where}: ${game.nextLevelName} is open`).toBe(true);
}

describe('AC-M20-33: the next level’s name is never one that’s still locked', () => {
  for (const [pack, before] of [[MAIN, []], [WORLD, MAIN.slice(0, 8)]] as const)
    for (const [i, id] of pack.entries())
      it(`AC-M20-33: the first pass of ${id} names the level Next opens, or nothing at the collection's end`, () => {
        const helped = i % 2 === 1; // with help too: it opens the next level all the same
        const game = gameWith([...before, ...pack.slice(0, i)]);
        expect(pass(game, id, helped).passed, 'fixture check: it passes').toBe(true);
        expect(game.result!.assisted, 'fixture check: with help').toBe(helped);
        expectHonest(game, id);
        const name = game.nextLevelName;
        expect(name).toBe(i + 1 < pack.length ? ALL_LEVELS[ids.indexOf(pack[i + 1])].name : null);
        if (name === null) return;
        game.leaveResult('next');
        expect(game.level.name, 'and Next goes there').toBe(name);
      });

  it('AC-M20-33: a world level with a star, in a collection that’s still closed, names nothing', () => {
    const game = gameWith([...MAIN.slice(0, 3), WORLD[0]]);
    expect(pass(game, WORLD[0]).passed, 'fixture check').toBe(true);
    expect(game.levelList().find((l) => l.id === WORLD[1])!.unlocked, 'fixture check: the next one is locked').toBe(false);
    expectHonest(game, WORLD[0]);
    expect(game.nextLevelName).toBeNull();
  });

  it('AC-M20-33: a loss and a pass over budget name nothing, even after an earlier pass', () => {
    const game = gameWith(MAIN.slice(0, 5));
    pass(game, MAIN[3]);
    expect(game.nextLevelName, 'fixture check: a pass names a level').not.toBeNull();
    game.leaveResult('back');
    const over = pass(game, MAIN[3], false, (d) => d.members.forEach((m) => m.material === 'wood' && (m.material = 'steel')));
    expect(over, 'fixture check: it held, over budget').toMatchObject({ outcome: 'win', passed: false });
    expect(game.nextLevelName).toBeNull();
    game.leaveResult('back');
    const lost = pass(game, MAIN[3], false, (d) => (d.members = d.members.filter((m) => m.material === 'road')));
    expect(lost.outcome, 'fixture check: a bare road falls').toBe('lose');
    expect(game.nextLevelName).toBeNull();
  });

  it('AC-M20-32, 33: neither goes into the result itself, which is the same with help and without (AC-M8-21)', () => {
    const game = gameWith(MAIN.slice(0, 5));
    const r = pass(game, MAIN[3]) as unknown as Record<string, unknown>;
    expect(game.nextLevelName, 'fixture check').not.toBeNull();
    for (const value of Object.values(r)) {
      expect(value).not.toBe(game.nextLevelName);
      if (typeof value === 'string') expect(value).not.toMatch(/best/i);
    }
  });
});
