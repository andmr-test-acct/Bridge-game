// A finished goal looks finished: the next star's target, the engineer's line and the badge's button (AC-M23-58, 59). Logic only. Contract:
// support/clear.ts. The panel itself, and its height, is clear-result.spec.ts.
//
// River crossing: three stars at $6,520, two at $7,660, budget $8,800; engineer's cost $6,212.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { helped, inSteel, kept, RIVER, RIVER_BRIDGES, roadOnly, savedRecord, type DesignJson, type Raw } from '../m17/support/engineer';
import { CLEAR, fill, goal, money, type ClearGame } from './support/clear';
import { triangles } from './support/fix';
import { gameOn, openOn, run } from './support/game';

const levelOf = (id: string) => ALL_LEVELS.find((l) => l.id === id)! as LevelSpec;
const seen = (id: string) => ({ stored: { 'bridge-game.seen': `demo,discovery,hint-offer,${id}` } });
const river = (record?: Raw) => openOn(RIVER, { ...seen(RIVER), ...(record && { levels: { [RIVER]: record } }) }).game as unknown as ClearGame;
/** One star: the kept bridge with more and more of its wood in steel, until it's past the two-star target. */
const ONE_STAR: DesignJson = (() => {
  for (let n = 1; n < 99; n++) {
    const d = inSteel(kept(RIVER), n);
    const { game } = gameOn();
    game.openCustom(levelOf(RIVER));
    game.editor.restore(structuredClone(d) as never);
    if (game.editor.cost() > 7_660) return d;
  }
  throw new Error('no such bridge');
})();
const TWO_STARS = RIVER_BRIDGES[6612];
const THREE_STARS = RIVER_BRIDGES[6392];
/** Test it, and give the goal line. */
const goalFor = (game: ClearGame, design: DesignJson, expected: Partial<{ passed: boolean; stars: number; assisted: boolean; outcome: string }>) => {
  expect(run(game, design), 'fixture check').toMatchObject(expected);
  return game.goalLine;
};

describe('AC-M23-58: one star goal: the next one', () => {
  it('AC-M23-58: the table: one star, two stars, three stars on your own', () => {
    const game = river();
    expect(goalFor(game, ONE_STAR, { passed: true, stars: 1, assisted: false })).toBe(goal('two', 7_660, Math.round(game.result!.cost) - 7_660));
    expect(goalFor(game, TWO_STARS, { passed: true, stars: 2, assisted: false })).toBe(goal('three', 6_520, 92));
    expect(goalFor(game, THREE_STARS, { passed: true, stars: 3, assisted: false })).toBe('');
  });

  it('AC-M23-58: the criterion’s own figures: "$140 to save", for the second star and for the third', () => {
    for (const [stars, line] of [[{ two: 6_472, three: 5_682 }, goal('two', 6_472, 140)], [{ two: 7_000, three: 6_472 }, goal('three', 6_472, 140)]] as const) {
      const { game } = gameOn() as unknown as { game: ClearGame };
      game.openCustom({ ...levelOf(RIVER), stars } as LevelSpec);
      expect(goalFor(game, TWO_STARS, { passed: true })).toBe(line);
      expect(line).toMatch(/^★{2,3} at \$6,472 or less: \$140 to save$/);
    }
  });

  it('AC-M23-58: none on any pass once your best has three stars, also a best from an earlier version of the game', () => {
    // Before M8 a record had only its stars and its best.
    const old = { stars: 3, best: { stars: 3, cost: 6_212, design: kept(RIVER) }, last: null };
    for (const [name, record] of [['now', savedRecord(3, 6_392, THREE_STARS)], ['an old save', old]] as const) {
      const game = river(record);
      expect(goalFor(game, ONE_STAR, { passed: true, stars: 1 }), `${name}: one star`).toBe('');
      expect(goalFor(game, TWO_STARS, { passed: true, stars: 2 }), `${name}: two stars`).toBe('');
      expect(goalFor(game, helped(TWO_STARS), { passed: true, stars: 2, assisted: true }), `${name}: with help`).toBe('');
      expect(goalFor(game, THREE_STARS, { passed: true, stars: 3 }), `${name}: three stars`).toBe('');
    }
  });

  it('AC-M23-58: a best with fewer stars hides nothing: the goal is this run’s next star', () => {
    expect(goalFor(river(savedRecord(1, 7_700, ONE_STAR)), TWO_STARS, { passed: true, stars: 2 })).toBe(goal('three', 6_520, 92));
    expect(goalFor(river(savedRecord(1, 7_700, ONE_STAR)), ONE_STAR, { passed: true, stars: 1 })).toMatch(/^★★ at \$7,660 or less: \$[\d,]+ to save$/);
  });

  it('AC-M23-58: with help, what’s left to earn on your own, with nothing to save; three stars with help finish nothing', () => {
    for (const design of [ONE_STAR, TWO_STARS, THREE_STARS]) {
      const game = river();
      expect(goalFor(game, helped(design), { passed: true, assisted: true }), 'none of your own').toBe(goal('two', 7_660));
    }
    for (const [own, line] of [[1, goal('two', 7_660)], [2, goal('three', 6_520)], [3, '']] as const)
      expect(goalFor(river(savedRecord(own, 6_612, TWO_STARS)), helped(THREE_STARS), { passed: true, assisted: true, stars: 3 }), `${own} of your own`).toBe(line);
    const record = { ...savedRecord(0, null), stars: 3, assistedStars: 3 };
    expect(goalFor(river(record), TWO_STARS, { passed: true, stars: 2, assisted: false }), 'three with help before, two on your own now').toBe(goal('three', 6_520, 92));
  });

  it('AC-M23-58: none over budget or after a fall, and none left from the pass before', () => {
    const game = river();
    expect(goalFor(game, TWO_STARS, { passed: true })).not.toBe('');
    expect(goalFor(game, inSteel(kept(RIVER), 99), { outcome: 'win', passed: false })).toBe('');
    expect(goalFor(game, TWO_STARS, { passed: true })).not.toBe('');
    expect(goalFor(game, roadOnly(kept(RIVER)), { outcome: 'lose', passed: false })).toBe('');
  });

  it('AC-M23-58: none in the sandbox, nor on a level with no stars; a custom level has its own, whatever you’ve saved under its ID', () => {
    const game = river(savedRecord(3, 6_212, kept(RIVER)));
    game.openCustom(levelOf(RIVER));
    expect(goalFor(game, TWO_STARS, { passed: true, stars: 2 })).toBe(goal('three', 6_520, 92));
    game.openCustom({ ...levelOf(RIVER), stars: undefined } as LevelSpec);
    expect(goalFor(game, TWO_STARS, { passed: true })).toBe('');
    game.openSandbox();
    expect(goalFor(game, triangles({ road: { start: { x: 0, y: 0 }, end: { x: 12 } }, anchors: game.level.anchors }, 1.5, 'steel'), { passed: true })).toBe('');
  });

  it('AC-M23-58: a dollar over the target is "$1 to save"; at the target the star is yours, so it’s the next one, or none', () => {
    const { game } = gameOn() as unknown as { game: ClearGame };
    const lineAt = (two: number, three: number, stars: number) => {
      game.openCustom({ ...levelOf(RIVER), stars: { two, three } } as LevelSpec);
      return goalFor(game, TWO_STARS, { passed: true, stars });
    };
    expect(lineAt(6_611, 6_000, 1)).toBe(goal('two', 6_611, 1));
    expect(lineAt(6_612, 6_611, 2)).toBe(goal('three', 6_611, 1));
    expect(lineAt(7_000, 6_612, 3)).toBe('');
  });

  it('AC-M23-58: on level 1 with its guide open, the same', () => {
    const { game } = gameOn({ stored: { 'bridge-game.seen': 'demo' } }) as unknown as { game: ClearGame };
    game.openLevel(0);
    const { two } = game.level.stars!;
    const kind = inSteel(kept('first-crossing'), 5);
    const r = run(game, kind);
    expect([r.passed, r.stars, game.tourShown], 'fixture check').toEqual([true, 1, true]);
    expect(game.goalLine).toBe(goal('two', two, r.cost - two));
  });

  it('AC-M23-58: the line isn’t in the result itself, which is the same with help and without (AC-M8-21)', () => {
    const game = river();
    goalFor(game, TWO_STARS, { passed: true });
    expect(JSON.stringify(game.result)).not.toMatch(/to save|or less/);
    expect(game.result!.thresholds, 'fixture check: its figures are').toEqual({ two: 7_660, three: 6_520 });
  });
});

describe('AC-M23-59: the engineer’s line', () => {
  const gap = (n: number, best = false) => fill(best ? CLEAR.gap.best : CLEAR.gap.now, { money: money(n) });

  it('AC-M23-59: "Your best is" only when this pass isn’t your best; the gap is from your best each time', () => {
    const game = river();
    const lineFor = (design: DesignJson) => (expect(run(game, design), 'fixture check').toMatchObject({ passed: true, stars: 3 }), game.engineerLine);
    expect(lineFor(RIVER_BRIDGES[6500]), 'the first pass').toBe(gap(288));
    expect(lineFor(RIVER_BRIDGES[6392]), 'a new best').toBe(gap(180));
    expect(lineFor(RIVER_BRIDGES[6392]), 'the same as your best').toBe(gap(180));
    expect(lineFor(RIVER_BRIDGES[6500]), 'dearer than your best').toBe(gap(180, true));
    expect(game.bestLine, 'fixture check').toBe('Your best: $6,392');
    expect(lineFor(kept(RIVER))).toBe("Engineer's badge earned!");
    expect(lineFor(RIVER_BRIDGES[6500]), 'with the badge, as today').toBe("Engineer's badge");
  });
});

describe('AC-M23-59: the badge’s button', () => {
  it('AC-M23-59: "See what’s new" when an unlock follows, and it comes; "Got it" when none does; never "Next"', () => {
    const order = ALL_LEVELS.map((l) => l.id);
    const unlocks: string[] = [];
    for (const id of order) {
      const { game } = openOn(id, seen(id));
      run(game, kept(id));
      expect(game.badgeCard, `${id}: fixture check`).not.toBeNull();
      const { button } = game.badgeCard!;
      expect(game.unlock, `${id}: the badge first`).toBeNull();
      game.closeBadge();
      expect(button, id).toBe(game.unlock ? CLEAR.badge.unlock : CLEAR.badge.last);
      if (game.unlock) unlocks.push(id);
      expect(game.badgeCard).toBeNull();
    }
    expect(unlocks, 'fixture check: before steel and cable').toEqual(['wider-gap', RIVER]);
  });

  it('AC-M23-59: on a later pass, when the material is yours already, "Got it"; then the order stays: the guide’s last card, or the real bridge’s', () => {
    const later = openOn('wider-gap', { ...seen('wider-gap'), levels: { 'wider-gap': savedRecord(1, null) } }).game;
    run(later, kept('wider-gap'));
    expect(later.badgeCard!.button).toBe(CLEAR.badge.last);
    const first = openOn('first-crossing').game as unknown as ClearGame;
    run(first, kept('first-crossing'));
    expect(first.badgeCard!.button).toBe(CLEAR.badge.last);
    first.closeBadge();
    expect(first.tourStep().id).toBe('done');
    const world = openOn('stone-arch', seen('stone-arch')).game;
    run(world, kept('stone-arch'));
    expect([world.badgeCard!.button, world.cardView]).toEqual([CLEAR.badge.last, null]);
    world.closeBadge();
    expect(world.cardView).toEqual({ levelId: 'stone-arch', from: 'result' });
  });
});
