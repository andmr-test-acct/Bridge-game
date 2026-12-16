// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
// M8 acceptance (amended 2026-11-22, from play-testing): Editor.clear() behind the Clear button (AC-M8-24), and the
// Revised 2026-11-30 for AC-M13-10: clear() becomes clear({ keepRoad }); AC-M8-24's Clear is clear({ keepRoad: false }).
// guide's drawing constants (AC-M8-13, decision 14).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   src/core/editor.ts: Editor.clear(): EditResult removes every member and joint and sells every bought pier, as one
//   undoable step; on a design that's already empty (no members, joints or bought piers) it changes nothing and adds
//   no undo step ({ ok: true, changed: false }). The empty design is your own (origin cleared, AC-M8-07).
//   src/render/solution-overlay.ts exports GUIDE_OUTLINE = '#111827', GUIDE_OUTLINE_EXTRA = 2, GUIDE_DASH = [10, 6], GUIDE_ALPHA = 0.9,
//   GUIDE_MATCHED_ALPHA = 0.25 and GUIDE_MATCH_TOLERANCE = 0.01 (m).
//   src/game.ts: clearing doesn't end the visit (Game.visitAssisted stays as it was).
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../../src/core/design';
import { Editor, type EditResult } from '../../../../src/core/editor';
import { Game } from '../../../../src/game';
import { referenceOf } from '../../../../src/learning/solution';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { GUIDE_ALPHA, GUIDE_DASH, GUIDE_MATCHED_ALPHA, GUIDE_MATCH_TOLERANCE, GUIDE_OUTLINE, GUIDE_OUTLINE_EXTRA } from '../../../../src/render/solution-overlay';
import { Progress } from '../../../../src/storage/progress';
import { byId } from '../../../support/level-ids';

type EditorM8 = Editor & { loadSolution(design: Design): EditResult; clear(opts: { keepRoad: boolean }): EditResult };
type GameM8 = Game & { readonly visitAssisted: boolean; readonly confirm: null | 'partial' | 'full'; revealHint(): void; answerConfirm(ok: boolean): void };
const originOf = (d: Design): unknown => (d as Design & { origin?: unknown }).origin;
const RIVER = byId(LEVELS, 'river-crossing'); // pier slot P1; by ID (M11 decision 1)

describe('AC-M8-24: Editor.clear()', () => {
  it('AC-M8-24: removes every member and joint and sells every bought pier, as one undo step; undo brings it all back, origin included; redo clears again', () => {
    const e = new Editor(RIVER) as EditorM8;
    e.loadSolution(referenceOf(RIVER)!);
    const before = e.design;
    expect(before.piers, 'fixture check: the loaded solution buys P1').toEqual(['P1']);
    expect(originOf(before)).toBe('solution');
    let notified = 0;
    e.subscribe(() => notified++);

    expect(e.clear({ keepRoad: false })).toMatchObject({ ok: true, changed: true });
    expect(notified, 'one change').toBe(1);
    const cleared = e.design;
    expect(cleared.members).toEqual([]);
    expect(cleared.joints).toEqual([]);
    expect(cleared.piers ?? [], 'the pier is sold').toEqual([]);
    expect(e.isPierBought('P1')).toBe(false);
    expect(originOf(cleared), 'the empty design is your own (AC-M8-07)').toBeUndefined();
    expect(e.cost()).toBe(0);

    expect(e.undo()).toBe(true);
    expect(e.design, 'one undo: deep-equal, with its piers and origin').toEqual(before);
    expect(e.isPierBought('P1')).toBe(true);
    expect(e.redo()).toBe(true);
    expect(e.design).toEqual(cleared);
    e.undo();
    e.undo();
    expect(e.design.members, 'two undos go past the load').toEqual([]);
    expect(e.canUndo).toBe(false);
  });

  it('AC-M8-24: on an empty design it changes nothing and adds no undo step; a bought pier on its own counts as something to clear', () => {
    const e = new Editor(RIVER) as EditorM8;
    expect(e.clear({ keepRoad: false })).toMatchObject({ ok: true, changed: false });
    expect(e.canUndo).toBe(false);

    e.buyPier('P1');
    expect(e.clear({ keepRoad: false })).toMatchObject({ ok: true, changed: true });
    expect(e.isPierBought('P1')).toBe(false);
    e.undo();
    expect(e.isPierBought('P1')).toBe(true);
  });

  it('AC-M8-24: clearing doesn’t end the visit: an assisted visit stays assisted', () => {
    const data = new Map<string, string>();
    const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
    const game = new Game(undefined, new Progress(store, LEVELS.map((l) => l.id))) as GameM8;
    game.openLevel(0);
    game.editor.loadDesign(JSON.stringify(LEVELS[0].reference));
    while ((game as unknown as { hintsRevealed(): number }).hintsRevealed() < 3) {
      game.revealHint();
      if (game.confirm) game.answerConfirm(true);
    }
    expect(game.visitAssisted, 'fixture check').toBe(true);
    (game.editor as EditorM8).clear({ keepRoad: false });
    expect(game.editor.design.members).toEqual([]);
    expect(game.visitAssisted).toBe(true);
    expect(game.level.id).toBe(LEVELS[0].id);
  });
});

describe('AC-M8-13: the guide’s drawing constants (decision 14)', () => {
  // Decision 17: the dashes keep their materials' colours, over a dark outline.
  it('AC-M8-13: GUIDE_OUTLINE #111827 (2 px wider), GUIDE_DASH [10, 6], GUIDE_ALPHA 0.9, GUIDE_MATCHED_ALPHA 0.25, GUIDE_MATCH_TOLERANCE 0.01 m', () => {
    expect(GUIDE_OUTLINE.toLowerCase()).toBe('#111827');
    expect(GUIDE_OUTLINE_EXTRA).toBe(2);
    expect([...GUIDE_DASH]).toEqual([10, 6]);
    expect(GUIDE_ALPHA).toBe(0.9);
    expect(GUIDE_MATCHED_ALPHA).toBe(0.25);
    expect(GUIDE_MATCH_TOLERANCE).toBe(0.01);
  });
});
