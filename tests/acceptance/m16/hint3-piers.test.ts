// M16b acceptance, AC-M16-14: hint 3 shows the reference's piers.
//
// Contract (src/learning/solution.ts): guideParts(level, 'partial').piers lists EVERY pier the reference buys, in the level's order
// (pierSlots order), whether or not hint 3's members reach them; the full guide is unchanged (the piers its members attach to,
// which is every pier the reference buys). The see-through piers are drawn (overlayShapes(...).piers) only while unbought.
import { describe, expect, it } from 'vitest';
import { Game } from '../../../src/game';
import { Camera } from '../../../src/render/camera';
import { overlayShapes } from '../../../src/render/solution-overlay';
import { guideParts, partialOf, referenceOf } from '../../../src/learning/solution';
import { Progress } from '../../../src/storage/progress';
import { LEVELS } from '../../../src/levels';
import { river, type RiverId } from './support/m16b';

const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};
const camera = () => new Camera({ center: { x: 8, y: 0 }, zoom: 40, viewport: { width: 1000, height: 600 } });
function hint3(id: RiverId): Game {
  const ids = LEVELS.map((l) => l.id);
  const game = new Game(undefined, new Progress(memory(), ids));
  game.openCustom(river(id));
  for (let i = 0; i < 3; i++) {
    game.revealHint();
    if (game.confirm) game.answerConfirm(true);
  }
  return game;
}

describe('AC-M16-14: hint 3’s piers', () => {
  it('AC-M16-14: Heavy river: hint 3 shows P2 and P5 (today’s rule gives only P2: P5 at x = 14 is past the first third)', () => {
    const level = river('heavy-river');
    expect(referenceOf(level)!.piers, 'fixture check: the reference buys P2 and P5').toEqual(['P2', 'P5']);
    expect(guideParts(level, 'partial')!.piers).toEqual(['P2', 'P5']);
    expect(guideParts(level, 'full')!.piers, 'the full guide is unchanged').toEqual(['P2', 'P5']);
  });

  it('AC-M16-14: River crossing: hint 3 shows P2', () => {
    const level = river('river-crossing');
    expect(referenceOf(level)!.piers).toEqual(['P2']);
    expect(guideParts(level, 'partial')!.piers).toEqual(['P2']);
    expect(guideParts(level, 'full')!.piers).toEqual(['P2']);
  });

  it('AC-M16-14: hint 3 still shows only its first-third members; its pier list is the reference’s, in the level’s order, whether or not a member reaches the pier', () => {
    const level = river('heavy-river');
    const partial = guideParts(level, 'partial')!;
    const full = guideParts(level, 'full')!;
    expect(partial.members.length, 'fixture check: hint 3 shows part of the reference').toBeLessThan(full.members.length);
    const ends = new Set(partial.members.flatMap((m) => [m.a, m.b]));
    expect(ends.has('P5'), 'fixture check: no member of hint 3 reaches P5, yet P5 is listed').toBe(false);
    expect(partialOf(level)!.piers, 'the design the hint 3 guide stands for buys both').toEqual(['P2', 'P5']);
  });

  it('AC-M16-14: a level with no pier slots has no piers in its guide', () => {
    expect(guideParts(LEVELS[0], 'partial')!.piers).toEqual([]);
  });

  it('AC-M16-14: the drawn guide: after hint 3, both see-through piers are listed; buying one removes it from the list, down to the bed as before', () => {
    const game = hint3('heavy-river');
    expect(game.guide, 'fixture check: hint 3 shows the partial guide').toBe('partial');
    expect(overlayShapes(game, camera())!.piers).toEqual(['P2', 'P5']);
    game.editor.buyPier('P2');
    expect(overlayShapes(game, camera())!.piers, 'only while unbought').toEqual(['P5']);
    game.editor.buyPier('P5');
    expect(overlayShapes(game, camera())!.piers).toEqual([]);
  });

  it('AC-M16-14: River crossing’s hint 3 draws the see-through P2', () => {
    const game = hint3('river-crossing');
    expect(overlayShapes(game, camera())!.piers).toEqual(['P2']);
  });
});
