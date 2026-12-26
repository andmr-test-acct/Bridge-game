// The new toolbar (H+ Light): Mirror's introduction comes once (AC-M23-82). Logic only: where it is, and the switch itself, are toolbar-mirror.spec.ts.
// Contract: support/toolbar-words.ts.
import { beforeEach, describe, expect, it } from 'vitest';
import type { Vec2 } from '../../../src/core/geometry';
import { PROGRESS_KEY } from '../../../src/storage/progress';
import { gameOn, open, openOn, piece, SEEN_KEY, type Setup } from './support/game';
import type { ToolGame } from './support/toolbar-words';

const STEEL = 'stronger-stuff'; // 14 m across, so its middle is at 7
const MIDDLE = 7;
const seen = (id = STEEL) => ({ [SEEN_KEY]: `demo,discovery,${id}` });
const start = (setup: Setup = {}, id = STEEL) => {
  const g = openOn(id, { stored: seen(id), ...setup });
  return { ...g, game: g.game as ToolGame };
};
const over = (p: Vec2): Vec2 => ({ x: 2 * MIDDLE - p.x, y: p.y });
const A: [Vec2, Vec2] = [{ x: 0, y: 0 }, { x: 1, y: 1 }];
const B: [Vec2, Vec2] = [{ x: 1, y: 1 }, { x: 2, y: 0 }];
const C: [Vec2, Vec2] = [{ x: 2, y: 0 }, { x: 3, y: 1 }];
/** A piece on the left, then its mirror image on the right, by hand. */
const both = (game: ToolGame, [a, b] = A, material = 'wood') => {
  piece(game, a, b, material);
  piece(game, over(a), over(b), material);
};

let g: ReturnType<typeof start>;
beforeEach(() => void (g = start()));

describe('AC-M23-82: Mirror introduces itself', () => {
  it('AC-M23-82: when you’ve built a piece and then its mirror image by hand, whichever end you start from; not before', () => {
    expect(g.game.mirrorIntro).toBe(false);
    piece(g.game, ...A);
    expect(g.game.mirrorIntro, 'after the first').toBe(false);
    piece(g.game, over(A[1]), over(A[0]));
    expect(g.game.mirrorIntro).toBe(true);
    const { game } = start();
    piece(game, over(A[0]), over(A[1]), 'steel');
    piece(game, ...A, 'steel');
    expect(game.mirrorIntro, 'the right half first').toBe(true);
  });

  it('AC-M23-82: once ever: not again after Got it, on another level, or after the page is loaded again', () => {
    both(g.game);
    expect(g.game.mirrorIntro).toBe(true);
    g.game.closeMirrorIntro();
    expect(g.game.mirrorIntro).toBe(false);
    both(g.game, B);
    expect(g.game.mirrorIntro, 'on this level').toBe(false);
    open(g.game, 'wider-gap');
    piece(g.game, ...A);
    piece(g.game, { x: 2 * g.game.editor.mirrorAxisX, y: 0 }, { x: 2 * g.game.editor.mirrorAxisX - 1, y: 1 });
    expect(g.game.mirrorIntro, 'on another').toBe(false);
    const again = g.reload().game as ToolGame;
    open(again, STEEL); // with the bridge as you left it
    both(again, C);
    expect(again.mirrorIntro, 'after a reload').toBe(false);
  });

  it('AC-M23-82: shown is shown: loading the page again without Got it doesn’t bring it back', () => {
    both(g.game);
    expect(g.game.mirrorIntro).toBe(true);
    const again = g.reload().game as ToolGame;
    open(again, STEEL);
    both(again, C);
    expect(again.mirrorIntro).toBe(false);
  });

  it('AC-M23-82: turning Mirror on closes it; and it never comes once you’ve used Mirror, before or after a reload', () => {
    both(g.game);
    g.game.builder.toggleMirror();
    expect(g.game.mirrorIntro).toBe(false);
    g.game.builder.toggleMirror();
    expect(g.game.mirrorIntro, 'off again').toBe(false);

    const used = start();
    used.game.builder.toggleMirror();
    piece(used.game, ...A);
    expect(used.game.mirrorIntro, 'built with Mirror').toBe(false);
    used.game.builder.toggleMirror();
    both(used.game, B);
    expect(used.game.mirrorIntro, 'you know it already').toBe(false);
    const again = used.reload().game as ToolGame;
    open(again, STEEL); // with the bridge as you left it
    both(again, C);
    expect(again.mirrorIntro, 'after a reload').toBe(false);
  });

  it('AC-M23-82: not for roads, a piece on the middle, two pieces that don’t match, a bridge that’s loaded, or Undo and Redo', () => {
    const none = (where: string) => expect(g.game.mirrorIntro, where).toBe(false);
    both(g.game, [{ x: 0, y: 0 }, { x: 2, y: 0 }], 'road');
    none('roads');
    piece(g.game, { x: 6, y: 1 }, { x: 8, y: 1 });
    none('a piece that is its own mirror image');
    piece(g.game, ...A);
    piece(g.game, { x: 12, y: 0 }, { x: 13, y: 1 });
    none('two that don’t match');
    const { design } = g.game.editor;
    const joints = [{ id: 'J1', x: 1, y: 1 }, { id: 'J2', x: 13, y: 1 }];
    const [left, right] = ['A1', 'A2'];
    expect(g.game.level.anchors.slice(0, 2).map((a) => a.id), 'fixture check').toEqual([left, right]);
    g.game.editor.restore({ ...design, joints, members: [{ id: 'M1', a: left, b: 'J1', material: 'wood' }, { id: 'M2', a: right, b: 'J2', material: 'wood' }] } as never);
    none('a bridge that’s loaded');
    g.game.builder.undo();
    g.game.builder.redo();
    none('Undo and Redo');
  });

  it('AC-M23-82: it waits its turn: not over the level’s card, in Force Analysis or in a test; and never while level 1’s guide is on', () => {
    const { game } = start({ stored: { [SEEN_KEY]: 'demo,discovery' } });
    expect(game.introShown, 'fixture check: the level’s card').not.toBeNull();
    both(game);
    expect([!!game.introShown, game.mirrorIntro]).toEqual([true, false]);
    game.closeIntro();
    expect(game.mirrorIntro, 'then it comes').toBe(true);
    game.setHelp(true);
    expect(game.mirrorIntro, 'under Help').toBe(false);
    game.setHelp(false);

    game.analysis.toggle();
    expect(game.mirrorIntro, 'in Force Analysis').toBe(false);

    const first = gameOn();
    open(first.game, 'first-crossing');
    const level1 = first.game as ToolGame;
    expect(level1.tourShown, 'fixture check: the guide is on').toBe(true);
    const axis = level1.editor.mirrorAxisX;
    piece(level1, ...A);
    piece(level1, { x: 2 * axis, y: 0 }, { x: 2 * axis - 1, y: 1 });
    expect(level1.mirrorIntro).toBe(false);
  });

  it('AC-M23-82: your progress isn’t touched: only that it’s been shown is saved; and it works when the browser won’t save', () => {
    // The same bridge by a player who has met it already: only the one word differs.
    const met = start({ stored: { [SEEN_KEY]: `${seen()[SEEN_KEY]},mirror` } });
    both(met.game);
    expect(met.game.mirrorIntro, 'fixture check').toBe(false);
    both(g.game);
    expect(g.game.mirrorIntro).toBe(true);
    g.game.closeMirrorIntro();
    expect(g.data.get(PROGRESS_KEY), 'fixture check: there is progress').toContain('first-crossing');
    expect([...g.data].sort()).toEqual([...met.data].sort());
    const { game } = start({ refuses: true });
    both(game);
    expect(game.mirrorIntro).toBe(true);
    game.closeMirrorIntro();
    both(game, B);
    expect(game.mirrorIntro, 'until the page closes').toBe(false);
  });
});
