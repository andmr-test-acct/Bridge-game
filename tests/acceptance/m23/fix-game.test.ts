// Revised 2026-12-25 (M23, Clear and honest; the user agreed): one hint at a time, not hints 1 and 2 at once (AC-M23-54; clear-hints.test.ts).
// "Help me fix it" in the game: when it's offered, its steps, Show me a hint, Open Force Analysis, Rewatch, the card in Build, and what it never does
// (AC-M23-40, 42, 44, 45, 47, 48, 49). Logic only.
//
// CONTRACT for the build (docs/acceptance/M23-help-me-fix-it.md): src/game.ts, Game gains
//     canFix: boolean             the last test didn't pass, so Help me fix it is offered
//     fix: Fix | null             what it says about the result on screen (fix-words.test.ts)
//     fixStep: Step | null        the step that's open: 'try', 'where', 'why' or 'rewatch'
//     showFix(step = 'try')       open the strip, or go to a step. From the replay too, which it closes
//     closeFix()                  Close and Esc: the result again
//     fixBack()                   Back to build, and a press outside
//     fixMore()                   the step's own button. fixPhysics: "The physics" is open; closed each time you come to Why
//     fixNote: { title, text } | null    the card in Build, when it's its turn;  closeFixNote()   "Got it"
//   src/learning/guide.ts         GuideNow's `explain` becomes `fix`: the strip is open
//   resultScene.player            Rewatch plays the result's own scene: its player is at the moment on every other step
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { diagnosisFixture, failureS, heavierEnd } from '../../support/diagnosis';
import { kept, RIVER, roadOnly, savedRecord, type DesignJson } from '../m17/support/engineer';
import { wrongAttempt, wrongDesign } from '../../support/wrong-attempts';
import { FIX, STEPS, triangles } from './support/fix';
import type { FixGame } from './support/fix-game';
import { gameOn, openOn, run, type Setup } from './support/game';
import { SLICE_2 } from './support/words';

const STEEL = 'stronger-stuff';
const FIRST = 'first-crossing';
const levelOf = (id: string) => ALL_LEVELS.find((l) => l.id === id)! as LevelSpec;
const wood = triangles(levelOf(STEEL), 1, 'wood');
const steel = triangles(levelOf(STEEL), 1, 'steel');
/** Level 3 with its card seen. */
const at = (id = STEEL, setup: Setup = {}) => {
  const g = openOn(id, { stored: { 'bridge-game.seen': `demo,${id}` }, ...setup });
  return { ...g, game: g.game as FixGame };
};
const back = (g: FixGame) => g.leaveResult('back');
/** Falls `n` times, and stays beside the last result. */
const fall = (g: FixGame, n: number, design: DesignJson = wood) => {
  for (let i = 0; i < n; i++) expect(run(g, design).passed, 'fixture check: it falls').toBe(false);
  return g;
};
const TIP = { title: FIX.rows.piece[2], text: 'Try a stronger material.' };

describe('AC-M23-40: when it’s offered', () => {
  it('AC-M23-40: after a fall and when it cost too much, not after a pass; on every level, a custom one and the sandbox', () => {
    for (const l of ALL_LEVELS as readonly LevelSpec[]) {
      const { game } = at(l.id);
      expect(game.canFix, `${l.id}: before a test`).toBe(false);
      run(game, wrongDesign(l, wrongAttempt(l.id)) as DesignJson);
      expect(game.canFix, l.id).toBe(true);
    }
    const { game } = at();
    run(game, steel);
    expect([game.result!.outcome, game.canFix], 'over budget').toEqual(['win', true]);
    const pass = at(RIVER).game;
    expect(run(pass, kept(RIVER)).passed, 'fixture check').toBe(true);
    expect([pass.canFix, pass.fix]).toEqual([false, null]);
    pass.showFix();
    expect(pass.fixStep, 'nothing to open').toBeNull();

    game.openCustom(levelOf(STEEL));
    fall(game, 1);
    expect(game.canFix, 'custom').toBe(true);
    game.openSandbox();
    fall(game, 1, { schemaVersion: 1, joints: [], members: [] });
    expect(game.canFix, 'the sandbox').toBe(true);
  });

  it('AC-M23-40: it opens on Try this; the steps go in any order; Close is the result again; from the replay it closes that', () => {
    const { game } = at();
    fall(game, 1);
    const { result } = game;
    game.showFix();
    expect(game.fixStep).toBe('try');
    for (const step of ['why', 'where', 'rewatch', 'try'] as const) {
      game.showFix(step);
      expect(game.fixStep).toBe(step);
    }
    game.closeFix();
    expect([game.fixStep, game.result === result, game.screen]).toEqual([null, true, 'build']);
    game.openReplay();
    game.showFix();
    expect([game.replay, game.fixStep]).toEqual([null, 'try']);
    game.fixBack();
    expect([game.fixStep, game.test, game.result]).toEqual([null, null, null]);
  });
});

describe('AC-M23-42: the first fall and the second', () => {
  const tryThis = (g: FixGame) => g.fix!.steps.try;

  it('AC-M23-42: a question first, then a tip from the second fall on, also when it falls for another reason', () => {
    const { game } = at();
    fall(game, 1);
    expect(tryThis(game)).toEqual({ title: game.result!.banner, text: FIX.rows.piece[1], more: FIX.more.where });
    game.showFix();
    game.fixMore();
    expect(game.fixStep, '"Show me where"').toBe('where');
    fall(game, 1, roadOnly(wood));
    expect(tryThis(game), 'only a road, the second time').toEqual({ title: FIX.rows.bareRoad[2], text: FIX.rows.bareRoad[3], more: FIX.more.hint });
    fall(game, 1);
    expect(tryThis(game)).toEqual({ ...TIP, more: FIX.more.hint });
  });

  it('AC-M23-42: a pass, or leaving the level, starts the count again; an over-budget test counts as a fall', () => {
    const { game } = at(RIVER);
    const flat = triangles(levelOf(RIVER), 0.5, 'wood');
    fall(game, 2, flat);
    expect(tryThis(game).title, 'fixture check: the tip').toBe(FIX.rows.piece[2]);
    expect(run(game, kept(RIVER)).passed, 'fixture check').toBe(true);
    fall(game, 1, flat);
    expect(tryThis(game).text, 'after a pass').toBe(FIX.rows.piece[1]);
    fall(game, 1, flat);
    expect(tryThis(game).title).toBe(FIX.rows.piece[2]);
    game.leaveResult('levels');
    game.openLevel(ALL_LEVELS.findIndex((l) => l.id === RIVER));
    fall(game, 1, flat);
    expect(tryThis(game).text, 'after leaving').toBe(FIX.rows.piece[1]);

    const dear = at().game;
    run(dear, steel);
    fall(dear, 1);
    expect(tryThis(dear), 'too dear, then a fall').toMatchObject(TIP);
  });

  it('AC-M23-42: over budget it says the same on the first test and the second, with no button', () => {
    const { game } = at();
    for (const which of ['first', 'second']) {
      run(game, steel);
      expect(tryThis(game), which).toEqual({ title: FIX.budget.title, text: FIX.budget.cheaper, more: null });
    }
    expect(game.fix!.steps.where).toEqual({ title: FIX.where.budget[0], text: FIX.where.budget[1], more: FIX.more.forces });
    expect(game.fix!.steps.why).toMatchObject({ title: FIX.whyBudget[0], text: FIX.whyBudget[1] });
    expect([game.fix!.marks, game.fix!.steps.rewatch], 'nothing marked, and no Rewatch').toEqual([null, null]);
    game.showFix();
    game.showFix('rewatch');
    expect(game.fixStep, 'no such step').not.toBe('rewatch');
  });
});

describe('AC-M23-44: Show me a hint', () => {
  const ask = (g: FixGame) => {
    g.showFix();
    expect([FIX.more.hint, FIX.more.nextHint, FIX.more.hints], 'fixture check').toContain(g.fix!.steps.try.more);
    g.fixMore();
  };
  /** Hints 3 and 4: not shown, offered or asked about. */
  const noAnswer = (g: FixGame) => [g.guide, g.confirm, g.visitAssisted, g.modalOpen];

  it('AC-M23-44: back in Build with hint 1, used and saved; the hints take the card’s place', () => {
    const { game, reload } = at();
    fall(game, 2);
    ask(game);
    expect([game.test, game.fixStep, game.hintsRevealed(), game.hintPanelShown, game.hintsCollapsed, game.fixNote]).toEqual([null, null, 1, true, false, null]);
    expect(noAnswer(game)).toEqual(['off', null, false, false]);
    expect(reload().progress.hintsRevealed(STEEL), 'saved').toBe(1);
  });

  it('AC-M23-44: with none or one seen it shows the next; with both, 3 or 4 seen it shows no more, and never asks', () => {
    for (const seen of [0, 1, 2, 3, 4]) {
      const { game } = at(STEEL, { levels: { [STEEL]: savedRecord(0, null, null, seen) }, stored: { 'bridge-game.seen': `demo,${STEEL}` } });
      expect(game.hintsRevealed(), 'fixture check').toBe(seen);
      if (seen === 2) game.toggleHints();
      for (let i = 0; i < 3; i++) {
        fall(game, 2);
        ask(game);
        expect(game.hintsRevealed(), `${seen} seen`).toBe(Math.max(Math.min(2, seen + i + 1), seen));
        expect([game.hintPanelShown, game.hintsCollapsed], `${seen} seen: on show`).toEqual([true, false]);
        expect(noAnswer(game), `${seen} seen`).toEqual(['off', null, false, false]);
      }
    }
  });

  it('AC-M23-44: a pass afterwards isn’t assisted, and its stars are your own', () => {
    const { game, progress } = at(RIVER);
    fall(game, 2, triangles(levelOf(RIVER), 0.5, 'wood'));
    ask(game);
    const r = run(game, kept(RIVER));
    expect([r.passed, r.stars, r.assisted, r.hintsUsed]).toEqual([true, 3, false, 1]);
    expect([progress.ownStars(RIVER), progress.assistedStars(RIVER)]).toEqual([3, 0]);
  });

  it('AC-M23-44: no button after a first fall, over budget, in the sandbox or on a level without hints', () => {
    const more = (g: FixGame) => g.fix!.steps.try.more;
    const { game } = at();
    fall(game, 1);
    expect(more(game)).toBe(FIX.more.where);
    run(game, steel);
    expect(more(game), 'over budget').toBeNull();
    game.openCustom({ ...levelOf(STEEL), hints: undefined } as LevelSpec);
    fall(game, 2);
    expect(game.fix!.steps.try, 'custom').toEqual({ ...TIP, more: null });
    game.openSandbox();
    fall(game, 2, { schemaVersion: 1, joints: [], members: [] });
    expect(game.fix!.steps.try.title, 'fixture check: a tip').toBe(FIX.rows.gap[2]);
    expect(more(game), 'the sandbox').toBeNull();
  });
});

describe('AC-M23-45: Open Force Analysis, and nothing marked in Build', () => {
  it('AC-M23-45: Build, with Force Analysis at the moment it broke and the piece picked', () => {
    for (const name of ['long-wood-strut', 'shallow-truss', 'wood-tie', 'soil-heavy', 'self-weight-buckle'] as const) {
      const fx = diagnosisFixture(name);
      const { game } = gameOn() as unknown as { game: FixGame };
      game.openCustom(fx.level);
      game.analysis.setView('all'); // M23 revision: the view used last. How hard? is forces-moment.test.ts
      run(game, fx.designJson);
      const f = game.test!.sim.result().failure!;
      const s = failureS(fx.level, fx.design, game.test!.sim.result());
      game.showFix('where');
      game.fixMore();
      expect([game.test, game.fixStep, game.analysis.open, game.analysis.loadCase], name).toEqual([null, null, true, s === null ? 'self-weight' : 'vehicle']);
      if (s !== null) expect(game.analysis.vehiclePosition, name).toBeCloseTo(s, 6);
      expect(game.builder.selection, name).toEqual({ kind: 'joint', id: f.anchorId ?? heavierEnd(fx.level, fx.design, f.memberId!, s) });
      expect(game.focus, name).toMatchObject({ ids: [f.anchorId ?? f.memberId] });
      game.analysis.toggle();
      expect([game.analysis.open, game.focus], `${name}: closed, nothing is marked in Build`).toEqual([false, null]);
    }
  });

  it('AC-M23-45: over budget it opens Force Analysis with nothing picked out', () => {
    const { game } = at();
    run(game, steel);
    game.showFix('where');
    game.fixMore();
    expect([game.test, game.analysis.open, game.focus]).toEqual([null, true, null]);
  });

  it('AC-M23-48: nothing is marked or picked in Build by any other way back, on a first fall or a second', () => {
    const ways: Record<string, (g: FixGame) => void> = {
      'Back to build': (g) => g.fixBack(),
      'Close, then Back to build': (g) => (g.closeFix(), back(g)),
      'Try this’s own button, then Back to build': (g) => (g.showFix('try'), g.fixMore(), g.fixBack()),
      'the replay': (g) => (g.closeFix(), g.openReplay(), g.closeReplay(), back(g)),
    };
    for (const n of [1, 2])
      for (const [name, go] of Object.entries(ways))
        for (const step of STEPS) {
          const { game } = at();
          fall(game, n);
          game.showFix(step);
          go(game);
          expect([game.test, game.focus, game.builder.selection, game.analysis.open], `${name}, from ${step}, fall ${n}`).toEqual([null, null, null, false]);
        }
  });
});

describe('AC-M23-46: The physics', () => {
  it('AC-M23-46: closed each time you come to Why', () => {
    const { game } = at();
    fall(game, 1);
    game.showFix('why');
    expect(game.fixPhysics).toBe(false);
    game.fixMore();
    expect(game.fixPhysics).toBe(true);
    game.fixMore();
    expect(game.fixPhysics, 'pressed again').toBe(false);
    game.fixMore();
    game.showFix('where');
    game.showFix('why');
    expect(game.fixPhysics, 'come back').toBe(false);
  });
});

describe('AC-M23-48: the tip comes with you', () => {
  it('AC-M23-48: after a second fall, by Back to build from the strip, from any step: its title and text, until "Got it"', () => {
    for (const step of STEPS) {
      const { game } = at();
      fall(game, 2);
      game.showFix(step);
      game.fixBack();
      expect(game.fixNote, step).toEqual(TIP);
    }
    const { game } = at();
    fall(game, 2);
    game.showFix();
    game.fixBack();
    game.editor.undo();
    expect(game.fixNote, 'it stays while you build').toEqual(TIP);
    game.closeFixNote();
    expect(game.fixNote).toBeNull();
  });

  it('AC-M23-48: over budget too, from the first test; not after a first fall, and not from the result’s own Back to build', () => {
    const { game } = at();
    run(game, steel);
    game.showFix();
    game.fixBack();
    expect(game.fixNote).toEqual({ title: FIX.budget.title, text: FIX.budget.cheaper });

    const one = at().game;
    fall(one, 1);
    one.showFix();
    one.fixBack();
    expect(one.fixNote, 'a first fall').toBeNull();
    fall(one, 1);
    back(one);
    expect(one.fixNote, 'the result’s own').toBeNull();
    fall(one, 1);
    one.showFix();
    one.closeFix();
    back(one);
    expect(one.fixNote, 'opened, closed, then the result’s own').toBeNull();
  });

  it('AC-M23-48: Test closes it for good; so does leaving the level; it hides in Force Analysis', () => {
    const { game } = at();
    const take = () => {
      fall(game, 2);
      game.showFix();
      game.fixBack();
      expect(game.fixNote, 'fixture check').toEqual(TIP);
    };
    take();
    game.analysis.toggle();
    expect(game.fixNote, 'Force Analysis').toBeNull();
    game.analysis.toggle();
    expect(game.fixNote, 'and back').toEqual(TIP);
    game.startTest();
    expect(game.fixNote, 'a test').toBeNull();
    game.resetTest();
    expect(game.fixNote, 'stopped').toBeNull();
    take();
    game.navigate('levels');
    game.openLevel(ALL_LEVELS.findIndex((l) => l.id === STEEL));
    expect(game.fixNote, 'left and came back').toBeNull();
  });

  it('AC-M23-48: one thing at a time: after Help, the guide and the demo; before a level’s card and an offer', () => {
    const up = (g: FixGame) => Object.entries({ help: g.helpOpen, demo: g.demoShown, tip: !!g.fixNote, card: !!g.introShown, offer: g.offerShown, support: !!g.supportCard }).flatMap(([k, on]) => (on ? [k] : []));
    // Level 3's own card, not seen yet. (Test closes a card, so it's asked for again.)
    const { game } = at(STEEL, { stored: { 'bridge-game.seen': 'demo' } });
    fall(game, 3);
    game.showFix();
    game.fixBack();
    game.askIntro();
    expect(up(game), 'before the level’s card and the offer').toEqual(['tip']);
    game.playDemo('faster');
    expect(up(game), 'the demo').toEqual(['demo']);
    game.closeDemo();
    expect(up(game)).toEqual(['tip']);
    game.closeFixNote();
    expect(up(game)).toEqual(['card']);
    game.closeIntro();
    expect(up(game)).toEqual(['offer']);
    expect(SLICE_2.offer.title, 'fixture check').toBeTruthy();
    game.setHelp(true);
    expect(up(game)).toEqual(['help']);
  });

  it('AC-M23-48: on level 1 with the guide on, the guide’s card shows instead', () => {
    const g = gameOn({ stored: { 'bridge-game.seen': `demo,${FIRST}` } });
    const game = g.game as FixGame;
    game.openLevel(0);
    const low = triangles(levelOf(FIRST), 0.5, 'wood');
    fall(game, 2, low);
    expect(game.tourShown, 'fixture check: the guide is on').toBe(true);
    game.showFix();
    expect(game.fix!.steps.try.text, 'the strip has its tip all the same').toBe('Try a taller bridge or more support.');
    game.fixBack();
    expect([game.tourShown, game.fixNote]).toEqual([true, null]);
    // Without the guide, on the same level.
    game.askTour(false);
    fall(game, 2, low);
    game.showFix();
    game.fixBack();
    expect(game.fixNote).toEqual({ title: FIX.rows.piece[2], text: 'Try a taller bridge or more support.' });
  });

  it('AC-M23-40: level 1’s guide: "Close! Press Help me fix it to see what to try.", with it outlined, then the strip’s Back to build', () => {
    const { game } = gameOn() as unknown as { game: FixGame };
    game.openLevel(0);
    fall(game, 1, triangles(levelOf(FIRST), 0.5, 'wood'));
    expect(game.tourStep()).toMatchObject({ id: 'close', text: FIX.guide, outline: ['result-fix'] });
    game.showFix();
    expect(game.tourStep()).toMatchObject({ id: 'close', outline: ['fix-back'] });
  });
});

describe('AC-M23-44: the offer of a hint waits for a third fall', () => {
  it('AC-M23-44: two in a row, none; three, "Want a nudge?"; never once Show me a hint has shown you one', () => {
    const { game } = at(RIVER);
    const low = triangles(levelOf(RIVER), 0.5, 'wood');
    fall(game, 2, low);
    back(game);
    expect(game.offerShown, 'two').toBe(false);
    fall(game, 1, low);
    back(game);
    expect(game.offerShown, 'three').toBe(true);

    const other = at(RIVER).game;
    fall(other, 2, low);
    other.showFix();
    other.fixMore();
    fall(other, 3, low);
    back(other);
    expect(other.offerShown).toBe(false);
  });
});

describe('AC-M23-49: what it never does', () => {
  it('AC-M23-49: opening it and every step changes nothing: storage, the bridge, its undo history, the cost, the stars, the hints', () => {
    for (const design of [wood, steel]) {
      const { game, data } = at();
      run(game, design);
      run(game, design);
      const now = () => structuredClone({ data: [...data], design: game.editor.design, undo: [game.editor.canUndo, game.editor.canRedo], cost: game.editor.cost(), result: game.result, hints: game.hintsRevealed(), assisted: game.visitAssisted, guide: game.guide });
      const before = now();
      game.showFix();
      for (const step of [...STEPS, 'where', 'try'] as const) game.showFix(step);
      game.showFix('why');
      game.fixMore();
      expect(now(), 'open').toEqual(before);
      game.closeFix();
      expect(now(), 'closed').toEqual(before);
      game.showFix();
      game.fixBack();
      game.closeFixNote();
      expect(now(), 'back in Build').toEqual({ ...before, result: null });
    }
  });

  it('AC-M23-49: a pass after using it isn’t assisted, with all its stars', () => {
    const { game } = at(RIVER);
    fall(game, 2, triangles(levelOf(RIVER), 0.5, 'wood'));
    for (const step of STEPS) game.showFix(step);
    game.fixBack();
    expect(run(game, kept(RIVER))).toMatchObject({ passed: true, stars: 3, assisted: false, hintsUsed: 0 });
  });
});
