// Help me fix it shows one hint at a time (AC-M23-54). Logic only. Contract: support/clear.ts; what's on the page is clear-hints.spec.ts.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { kept, RIVER, savedRecord } from '../m17/support/engineer';
import { CLEAR, type ClearGame } from './support/clear';
import { FIX, STEPS, triangles } from './support/fix';
import { gameOn, openOn, run, type Setup } from './support/game';

const levelOf = (id: string) => ALL_LEVELS.find((l) => l.id === id)! as LevelSpec;
const low = triangles(levelOf(RIVER), 0.5, 'wood');
const seenAll = (id: string) => ({ stored: { 'bridge-game.seen': `demo,${id}` } });
/** A level with this many hints seen. */
const at = (hints = 0, id = RIVER, setup: Setup = {}) => {
  const g = openOn(id, { ...seenAll(id), levels: { [id]: savedRecord(0, null, null, hints) }, ...setup });
  return { ...g, game: g.game as unknown as ClearGame };
};
const fall = (g: ClearGame, n = 1, design = low) => {
  for (let i = 0; i < n; i++) expect(run(g, design).passed, 'fixture check: it falls').toBe(false);
};
const button = (g: ClearGame) => g.fix!.steps.try.more;
const press = (g: ClearGame) => {
  g.showFix();
  g.fixMore();
};
/** Everything a hint could change. */
const spent = (g: ClearGame) => [g.hintsRevealed(), g.guide, g.confirm, g.visitAssisted, g.modalOpen];
const nothing = (hints: number) => [hints, 'off', null, false, false];

describe('AC-M23-54: each press shows one new hint', () => {
  it('AC-M23-54: the button says what it will do, and does that: hint 1, hint 2, then no more', () => {
    const { game, reload } = at();
    for (const [i, after] of [1, 2, 2, 2].entries()) {
      fall(game, i ? 1 : 2);
      expect(button(game), `press ${i + 1}`).toBe(CLEAR.hintButtons[Math.min(i, 2)]);
      press(game);
      expect(spent(game), `press ${i + 1}: seen now`).toEqual(nothing(after));
      expect([game.test, game.fixStep, game.fixNote, game.hintPanelShown, game.hintsCollapsed], `press ${i + 1}: back in Build, the hints open`).toEqual([null, null, null, true, false]);
      expect(reload().progress.hintsRevealed(RIVER), `press ${i + 1}: saved`).toBe(after);
    }
  });

  it('AC-M23-54: with 0 to 4 hints seen before: one more, one more, then none; 3 and 4 are never shown or asked about', () => {
    for (const hints of [0, 1, 2, 3, 4]) {
      const { game } = at(hints);
      fall(game, 2);
      expect(button(game), `${hints} seen`).toBe(CLEAR.hintButtons[hints]);
      if (hints) game.toggleHints();
      press(game);
      expect(spent(game), `${hints} seen`).toEqual(nothing(hints < 2 ? hints + 1 : hints));
      expect([game.hintPanelShown, game.hintsCollapsed], `${hints} seen: on show`).toEqual([true, false]);
    }
  });

  it('AC-M23-54: a hint seen with the Hint button counts here too, and the other way round', () => {
    const { game } = at();
    game.revealHint();
    fall(game, 2);
    expect(button(game)).toBe(CLEAR.hintButtons[1]);
    press(game);
    expect(game.hintsRevealed()).toBe(2);
    game.revealHint();
    expect([game.hintsRevealed(), game.confirm], 'the Hint button still asks before hint 3').toEqual([2, 'partial']);
  });

  it('AC-M23-54: nothing in the strip names hint 3 or 4, or counts the hints', () => {
    for (const hints of [0, 1, 2, 3, 4]) {
      const { game } = at(hints);
      fall(game, 2);
      // M32 revision (AC-M32-03): Why's "5 of your 23 pieces" counts pieces, not hints, so that sentence is left out.
      const said = STEPS.flatMap((s) => (game.fix!.steps[s] ? Object.values(game.fix!.steps[s]!) : [])).join(' | ').replace(/By our estimate, [^.]*\./g, '');
      expect(said, `${hints} seen`).not.toMatch(/hints?\s*\d|\d\s*(of|left|hints?)|third|fourth|last hint|solution|all (your |the )?hints/i);
      expect(game.fix!.steps.where.more, 'fixture check: the other steps are here').toBe(FIX.more.forces);
    }
  });
});

describe('AC-M23-54: only showing a hint for the first time spends it', () => {
  it('AC-M23-54: opening, every step, closing, going back, the replay, folding the panel, and leaving the level spend nothing', () => {
    for (const hints of [0, 1, 2]) {
      const { game, reload } = at(hints);
      const same = (what: string) => {
        expect(spent(game), `${hints} seen: ${what}`).toEqual(nothing(hints));
        expect(reload().progress.hintsRevealed(RIVER), `${hints} seen, saved: ${what}`).toBe(hints);
      };
      fall(game, 2);
      same('two falls');
      for (const step of [...STEPS, 'try'] as const) {
        game.showFix(step);
        same(step);
      }
      game.closeFix();
      game.showFix();
      same('closed and opened again');
      game.fixBack();
      same('Back to build');
      game.toggleHints();
      game.toggleHints();
      same('folded and opened');
      fall(game);
      game.openReplay();
      game.showFix();
      same('from the replay');
      game.leaveResult('levels');
      game.openLevel(ALL_LEVELS.findIndex((l) => l.id === RIVER));
      same('left and came back');
    }
  });

  it('AC-M23-54: after one press, the same: reopening shows hint 1 and spends no second one', () => {
    const { game, reload } = at();
    fall(game, 2);
    press(game);
    game.toggleHints();
    game.toggleHints();
    fall(game);
    game.showFix();
    game.closeFix();
    game.leaveResult('back');
    expect([game.hintsRevealed(), game.hintPanelShown], 'hint 1 is there to read in Build').toEqual([1, true]);
    game.navigate('levels');
    game.openLevel(ALL_LEVELS.findIndex((l) => l.id === RIVER));
    expect(game.hintsRevealed()).toBe(1);
    const again = reload().game as unknown as ClearGame;
    again.openLevel(ALL_LEVELS.findIndex((l) => l.id === RIVER));
    fall(again, 2);
    expect([again.hintsRevealed(), button(again)], 'and after a reload').toEqual([1, CLEAR.hintButtons[1]]);
  });

  it('AC-M23-54: a pass after one or two of them is your own, with all its stars', () => {
    for (const presses of [1, 2]) {
      const { game, progress } = at();
      fall(game);
      for (let i = 0; i < presses; i++) {
        fall(game);
        press(game);
      }
      expect(run(game, kept(RIVER))).toMatchObject({ passed: true, stars: 3, assisted: false, hintsUsed: presses });
      expect([progress.ownStars(RIVER), progress.assistedStars(RIVER)]).toEqual([3, 0]);
    }
  });
});

describe('AC-M23-54: where the button is', () => {
  it('AC-M23-54: as today: from the second fall on; not over budget, not without hints, not in the sandbox', () => {
    const { game } = at(1);
    fall(game);
    expect(button(game), 'a first fall').toBe(FIX.more.where);
    const dear = at(1, 'stronger-stuff').game;
    for (let i = 0; i < 2; i++) {
      run(dear, triangles(levelOf('stronger-stuff'), 1, 'steel'));
      expect(button(dear), 'over budget').toBeNull();
    }
    game.openCustom({ ...levelOf(RIVER), hints: undefined } as LevelSpec);
    fall(game, 2);
    expect(button(game), 'no hints').toBeNull();
    game.openSandbox();
    fall(game, 2, { schemaVersion: 1, joints: [], members: [] });
    expect(button(game), 'the sandbox').toBeNull();
  });

  it('AC-M23-54: a custom level with hints shows them one at a time too, and saves nothing', () => {
    const { game, data } = at();
    const before = JSON.stringify([...data]);
    game.openCustom(levelOf(RIVER));
    for (const after of [1, 2, 2]) {
      fall(game, 2);
      press(game);
      expect(game.hintsRevealed()).toBe(after);
    }
    expect(JSON.stringify([...data])).toBe(before);
  });

  it('AC-M23-54: on level 1 with its guide on, one at a time as well, and the guide stays', () => {
    const { game } = gameOn({ stored: { 'bridge-game.seen': 'demo' } }) as unknown as { game: ClearGame };
    game.openLevel(0);
    const flat = triangles(levelOf('first-crossing'), 0.5, 'wood');
    for (const after of [1, 2, 2]) {
      fall(game, after === 1 ? 2 : 1, flat);
      press(game);
      expect([game.hintsRevealed(), game.hintPanelShown, game.tourShown]).toEqual([after, true, true]);
    }
  });

  it('AC-M23-54: once it has shown you one, "Want a nudge?" never comes', () => {
    const { game } = at();
    fall(game, 2);
    press(game);
    fall(game, 3);
    game.leaveResult('back');
    expect(game.offerShown).toBe(false);
  });
});
