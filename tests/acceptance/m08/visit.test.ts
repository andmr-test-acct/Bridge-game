// M8 acceptance: what a visit is, and what makes a pass assisted (AC-M8-23).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions, "Visit"), src/game.ts — Game gains, for the visit:
//   readonly visitAssisted: boolean                 true from accepting the confirmation until the visit ends
//   readonly guide: 'off' | 'partial' | 'full'
//   readonly confirm: null | 'partial' | 'full'     the confirmation that is open, if any
//   readonly hintsCollapsed: boolean
//   hintsRevealed(): number                         the current level's count
//   revealHint(): void                              the Hint button; hint 3 or 4 on a visit that isn't assisted opens
//                                                   the confirmation instead, and is revealed only when it's accepted
//   toggleGuide(kind: 'partial' | 'full'): void     a hint's Show guide / Hide guide (asks when not yet assisted)
//   answerConfirm(ok: boolean): void                Show it / Cancel
//   toggleHints(): void                             Hide hints / Show hints
//   A visit begins when Build opens on a level (level select: openLevel, Next: leaveResult('next'), the hook:
//   openCustom). It ends when Build is left for level select or the menu (back(), leaveResult('levels'),
//   navigate('menu')), when another level or the sandbox opens, and on a reload (a new Game). Testing, the result
//   panel, the replay, Back to build (and testing again), Force Analysis, undo/redo, collapsing hints and hiding the
//   guide don't. There's no Retry (decision 16).
//   A pass is assisted when visitAssisted || design.origin === 'solution', decided when the run is scored:
//   ResultInfo.assisted (ObjectiveContext.assisted: objectives.test.ts).
//   src/learning/hints.ts: assistNote(visitAssisted: boolean, origin: 'player' | 'solution'): string | null, the
//   assist-note text: the first that applies of the visit's line and the origin's line, else null.
//   Editor.loadSolution(design) and src/learning/solution.ts referenceOf(level) as in origin.test.ts.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { EditResult, Editor } from '../../../src/core/editor';
import { loadLevel } from '../../../src/core/level-schema';
import { Game, type ResultInfo } from '../../../src/game';
import { assistNote } from '../../../src/learning/hints';
import { referenceOf } from '../../../src/learning/solution';
import { LEVELS } from '../../../src/levels';
import { Progress, PROGRESS_KEY } from '../../../src/storage/progress';
import { REPO_ROOT } from '../../support/repo';

type GameM8 = Game & {
  readonly visitAssisted: boolean;
  readonly guide: 'off' | 'partial' | 'full';
  readonly confirm: null | 'partial' | 'full';
  readonly hintsCollapsed: boolean;
  hintsRevealed(): number;
  revealHint(): void;
  toggleGuide(kind: 'partial' | 'full'): void;
  answerConfirm(ok: boolean): void;
  toggleHints(): void;
};
type ResultM8 = ResultInfo & { assisted: boolean; hintsUsed: number };
type EditorM8 = Editor & { loadSolution(design: Design): EditResult };

const HELP_LEVEL = () => loadLevel(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m8-help.json'), 'utf8')));

function memory() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
}

/** A game on a fresh profile (with storage), on First crossing's Build screen; levels 1 and 2 unlocked. */
function fresh(store = memory()): GameM8 {
  if (!store.getItem(PROGRESS_KEY)) store.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, levels: { [LEVELS[0].id]: { stars: 1, best: null, last: null } } }));
  const p = new Progress(store, LEVELS.map((l) => l.id));
  const game = new Game(undefined, p) as GameM8;
  game.openLevel(0);
  return game;
}

/** Reveal hints up to hint 3 and accept the confirmation: the visit is now assisted. */
function seeTheGuide(game: GameM8) {
  while (game.hintsRevealed() < 3) {
    game.revealHint();
    if (game.confirm) game.answerConfirm(true);
  }
  expect(game.visitAssisted, 'fixture check: the visit is assisted').toBe(true);
}

function runToEnd(game: Game): ResultM8 {
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  return game.result as ResultM8;
}

const useOwnReference = (game: Game) => game.editor.loadDesign(JSON.stringify(game.level.reference));

describe('AC-M8-23: what a visit is', () => {
  it('AC-M8-23: the visit is assisted from the moment the confirmation is accepted; hints 1 and 2 and a cancel don’t make it so', () => {
    const game = fresh();
    expect(game.visitAssisted).toBe(false);
    game.revealHint();
    game.revealHint();
    expect(game.hintsRevealed()).toBe(2);
    expect(game.confirm, 'hints 1 and 2 never ask').toBeNull();
    expect(game.visitAssisted).toBe(false);
    game.revealHint();
    expect(game.confirm).toBe('partial');
    expect(game.visitAssisted, 'not while the confirmation is open').toBe(false);
    game.answerConfirm(false);
    expect(game.visitAssisted).toBe(false);
    expect(game.guide).toBe('off');
    game.revealHint();
    game.answerConfirm(true);
    expect(game.visitAssisted).toBe(true);
    expect(game.guide).toBe('partial');
    game.revealHint();
    expect(game.confirm, 'once assisted, hint 4 doesn’t ask').toBeNull();
    expect(game.guide).toBe('full');
  });

  it('AC-M8-23: a visit begins from level select, from Next and with the hook’s loadLevel, not assisted and with the guide off', () => {
    const game = fresh();
    seeTheGuide(game);
    useOwnReference(game);
    runToEnd(game);
    game.leaveResult('next');
    expect(game.level.id).toBe(LEVELS[1].id);
    expect([game.visitAssisted, game.guide]).toEqual([false, 'off']);

    seeTheGuide(game);
    game.openCustom(HELP_LEVEL());
    expect([game.visitAssisted, game.guide]).toEqual([false, 'off']);
    seeTheGuide(game);
    game.openCustom(HELP_LEVEL());
    expect(game.visitAssisted, 'loading the same level again is a new visit').toBe(false);
  });

  const enders: [string, (g: GameM8) => void][] = [
    ['the Levels button (back to level select)', (g) => g.back()],
    ['the result panel’s Level select', (g) => {
      useOwnReference(g);
      runToEnd(g);
      g.leaveResult('levels');
    }],
    ['the main menu', (g) => g.navigate('menu')],
    ['opening another level', (g) => g.openLevel(1)],
    ['opening the sandbox', (g) => g.openSandbox()],
  ];
  for (const [what, end] of enders) {
    it(`AC-M8-23: ${what} ends the visit; back on the level it isn't assisted and the guide is off`, () => {
      const game = fresh();
      seeTheGuide(game);
      end(game);
      game.openLevel(0);
      expect(game.level.id).toBe(LEVELS[0].id);
      expect(game.visitAssisted).toBe(false);
      expect(game.guide).toBe('off');
      expect(game.confirm).toBeNull();
      expect(game.hintsRevealed(), 'the revealed hints stay').toBe(3);
    });
  }

  it('AC-M8-23: a reload ends the visit: nothing of the visit is saved', () => {
    const store = memory();
    const game = fresh(store);
    seeTheGuide(game);
    const again = new Game(undefined, new Progress(store, LEVELS.map((l) => l.id))) as GameM8;
    again.openLevel(0);
    expect([again.visitAssisted, again.guide, again.hintsRevealed()]).toEqual([false, 'off', 3]);
  });

  it('AC-M8-23: level select and straight back is a new visit, even though the design and undo history are kept', () => {
    const game = fresh();
    useOwnReference(game);
    seeTheGuide(game);
    const design = game.editor.design;
    game.back();
    game.openLevel(0);
    expect(game.editor.design, 'the design is kept (M6)').toEqual(design);
    expect(game.editor.canUndo, 'and its history').toBe(true);
    expect(game.visitAssisted).toBe(false);
  });

  it('AC-M8-23: testing, the result panel, the replay, Back to build, testing again, Force Analysis, undo, redo, collapsing hints and hiding the guide don’t end the visit', () => {
    const game = fresh();
    useOwnReference(game);
    game.editor.addMember({ x: 0, y: -2 }, { x: 1, y: -1 }, 'wood');
    seeTheGuide(game);
    const still = (what: string) => expect(game.visitAssisted, what).toBe(true);
    game.toggleHints();
    expect(game.hintsCollapsed).toBe(true);
    still('collapsing the hints');
    game.toggleHints();
    game.toggleGuide('partial');
    expect(game.guide).toBe('off');
    still('hiding the guide');
    game.toggleGuide('partial');
    expect(game.confirm, 'showing it again doesn’t ask').toBeNull();
    expect(game.guide).toBe('partial');
    game.analysis.setOpen(true);
    game.analysis.setOpen(false);
    still('Force Analysis');
    game.editor.undo();
    game.editor.redo();
    still('undo and redo');
    game.startTest();
    still('testing');
    for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    still('the result panel');
    game.openReplay();
    game.closeReplay();
    still('the replay');
    game.leaveResult('back');
    still('Back to build');
    runToEnd(game); // testing again from Build, on the same visit
    still('testing again');
    game.leaveResult('back');
    still('Back to build again');
  });
});

describe('AC-M8-23: what makes a pass assisted', () => {
  it('AC-M8-23: a pass of your own design on an assisted visit is assisted', () => {
    const game = fresh();
    useOwnReference(game);
    seeTheGuide(game);
    game.toggleGuide('partial'); // hiding the guide doesn't help
    expect(runToEnd(game)).toMatchObject({ passed: true, assisted: true });
  });

  it('AC-M8-23: a pass of a loaded solution is assisted on a later visit too; an own design on that visit is not', () => {
    const game = fresh();
    seeTheGuide(game);
    (game.editor as EditorM8).loadSolution(referenceOf(game.level)!);
    game.back();
    game.openLevel(0);
    expect(game.visitAssisted, 'fixture check: a new visit').toBe(false);
    expect(runToEnd(game)).toMatchObject({ passed: true, assisted: true });
    game.leaveResult('back');
    useOwnReference(game);
    expect(runToEnd(game)).toMatchObject({ passed: true, assisted: false });
  });

  it('AC-M8-23: hints 1 and 2 alone don’t make a pass assisted', () => {
    const game = fresh();
    game.revealHint();
    game.revealHint();
    useOwnReference(game);
    expect(runToEnd(game)).toMatchObject({ passed: true, assisted: false, hintsUsed: 2 });
  });

  it('AC-M8-23: on a custom level the visit rule is the same', () => {
    const game = new Game() as GameM8;
    game.openCustom(HELP_LEVEL());
    seeTheGuide(game);
    useOwnReference(game);
    expect(runToEnd(game)).toMatchObject({ passed: true, assisted: true, hintsUsed: 3 });
  });

  it('AC-M8-23: the assist note is the visit’s line first, then the origin’s, else none', () => {
    const VISIT = "You've seen the solution on this visit, so passes count as assisted. Leave the level and come back to build on your own.";
    const ORIGIN = 'Your design came from the solution, so passes count as assisted until it has no members left.';
    expect(assistNote(true, 'player')).toBe(VISIT);
    expect(assistNote(true, 'solution')).toBe(VISIT);
    expect(assistNote(false, 'solution')).toBe(ORIGIN);
    expect(assistNote(false, 'player')).toBeNull();
  });
});
