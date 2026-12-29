// M23 slice 1: when a card shows, what an unlock needs, and what neither may change (AC-M23-02, 05, 06). Contract: support/game.ts. How
// they look and where they sit is s1-card.spec.ts and s1-unlock.spec.ts.
import { describe, expect, it } from 'vitest';
import { PROGRESS_KEY } from '../../../src/storage/progress';
import { helped, inSteel, kept, RIVER, RIVER_BRIDGES, roadOnly, savedRecord } from '../m17/support/engineer';
import { Memory } from '../s01/fixtures';
import { newGame, openSave } from '../m22/support/game';
import { createSave } from '../m22/support/saves';
import { gameOn, IDS, open, openOn, piece, run, SEEN_KEY, upTo, type NewGame } from './support/game';
import { CARD_LEVELS } from './support/words';

const GAP = 'wider-gap';
const STEEL = 'stronger-stuff';
const up = (g: NewGame) => g.introShown?.level ?? null;

describe('AC-M23-02: when the card shows', () => {
  // Revised 2026-12-29 (M27: the Stone arch has a walkthrough in place of its card, walkthrough.test.ts; the user agreed)
  for (const id of CARD_LEVELS.filter((id) => id !== 'stone-arch'))
    it(`AC-M23-02: ${id}: its card is up the first time you open it, until you close it, and "What’s new here?" brings it back`, () => {
      const g = openOn(id);
      expect(up(g.game)).toBe(id);
      g.game.closeIntro();
      expect([up(g.game), g.game.introHere?.level]).toEqual([null, id]);
      g.game.back();
      open(g.game, id);
      expect(up(g.game), 'closed for good').toBeNull();
      expect(up(openOn(id, { stored: { [SEEN_KEY]: g.data.get(SEEN_KEY)! } }).game), 'and after a reload').toBeNull();
      g.game.askIntro();
      expect(up(g.game), 'asked for').toBe(id);
      g.game.closeIntro();
      expect(up(g.game)).toBeNull();
    });

  it('AC-M23-03: a level opened with a finger says "tap" from the start, and one opened by mouse "click"', () => {
    for (const pointer of ['touch', 'mouse'] as const) {
      const g = openOn(RIVER);
      g.game.back();
      g.game.builder.pointerType = pointer;
      open(g.game, 'soft-ground');
      expect(g.game.builder.pointerType).toBe(pointer);
    }
  });

  it('AC-M23-02: an unclosed card is still there on the next visit', () => {
    const g = openOn(STEEL);
    g.game.back();
    expect(up(g.game), 'not on the level list').toBeNull();
    open(g.game, STEEL);
    expect(up(g.game)).toBe(STEEL);
  });

  it('AC-M23-02: "Try it" picks the material in Build, from any tool; "Got it" changes no tool and no material', () => {
    for (const [id, material] of [[STEEL, 'steel'], ['cable-stays', 'cable']] as const) {
      const { game } = openOn(id);
      game.builder.setTool('select');
      game.closeIntro();
      expect([game.builder.tool, game.builder.material], id).toEqual(['build', material]);
    }
    const { game } = openOn('soft-ground');
    game.builder.setMaterial('wood');
    game.builder.setTool('select');
    game.closeIntro();
    expect([game.builder.tool, game.builder.material]).toEqual(['select', 'wood']);
  });

  // Revised 2026-12-25 (the user's play-test: AC-M23-27): pressing Test closes it for good; it used to be back afterwards.
  it('AC-M23-02: it’s away during a test, beside a result, in the replay and in Force Analysis; back after Force Analysis, but not after a test', () => {
    const { game } = openOn(RIVER);
    game.analysis.setOpen(true);
    expect(up(game), 'Force Analysis').toBeNull();
    game.analysis.setOpen(false);
    expect(up(game), 'closed again').toBe(RIVER);
    game.editor.restore(structuredClone(roadOnly(kept(RIVER))) as never);
    game.startTest();
    expect(up(game), 'a test').toBeNull();
    for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    expect(game.result, 'fixture check').toMatchObject({ outcome: 'lose' });
    expect(up(game), 'the result').toBeNull();
    game.openReplay();
    expect(up(game), 'the replay').toBeNull();
    game.closeReplay();
    expect(up(game), 'the result again').toBeNull();
    game.leaveResult('back');
    expect(up(game), 'Build').toBeNull();
  });

  it('AC-M23-02: you can build and undo while it shows', () => {
    const { game } = openOn(STEEL);
    piece(game, { x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    expect(up(game)).toBe(STEEL);
    game.builder.undo();
    expect([up(game), game.hasDesign]).toEqual([STEEL, false]);
  });

  it('AC-M23-02: a level you’ve passed shows no card, with help or without, but "What’s new here?" still does', () => {
    for (const record of [savedRecord(1, null), { ...savedRecord(1, null), ownStars: 0, assistedStars: 1 }]) {
      const { game } = openOn(STEEL, { levels: { [STEEL]: record } });
      expect([up(game), game.introHere?.level]).toEqual([null, STEEL]);
      game.askIntro();
      expect(up(game)).toBe(STEEL);
    }
  });

  it('AC-M23-02: levels without a card don’t offer one, nor do a custom level, the sandbox or a sandbox copy of a level with one', () => {
    const none = (g: NewGame, what: string) => {
      g.askIntro();
      expect([g.introHere, g.introShown], what).toEqual([null, null]);
    };
    for (const id of ['first-crossing', 'marsh', 'the-canyon', 'last-crossing', 'stone-viaduct', 'railway-truss']) none(openOn(id).game, id);
    const { game } = gameOn({ levels: upTo('heavy-river') });
    game.openSandbox();
    none(game, 'the sandbox');
    const { level } = openOn(STEEL).game;
    game.openCustom(level);
    none(game, 'a custom level');
    const memory = new Memory();
    const copy = newGame(memory) as NewGame;
    openSave(copy, createSave(memory, { levelId: 'stone-arch' }));
    expect(copy.place.kind, 'fixture check').toBe('sandbox-save');
    none(copy, 'a sandbox save');
  });

  it('AC-M23-02: opening a level writes nothing; closing its card writes only its own key', () => {
    const g = openOn('soft-ground');
    const before = new Map(g.data);
    expect(before.has(SEEN_KEY)).toBe(false);
    g.game.closeIntro();
    expect(g.seen()).toEqual(['soft-ground']);
    g.data.delete(SEEN_KEY);
    expect(g.data).toEqual(before);
  });

  it('AC-M23-02: when storage refuses, the page remembers until it’s closed', () => {
    const g = openOn('soft-ground', { refuses: true });
    expect(up(g.game)).toBe('soft-ground');
    g.game.closeIntro();
    g.game.back();
    open(g.game, 'soft-ground');
    expect(up(g.game), 'on this page').toBeNull();
    const again = g.reload().game;
    open(again, 'soft-ground');
    expect(up(again), 'a new page').toBe('soft-ground');
  });

  it('AC-M23-02: closing one card keeps the others’ place, and unknown words in the list do no harm', () => {
    const g = openOn('soft-ground', { stored: { [SEEN_KEY]: 'stronger-stuff,something-later' } });
    g.game.closeIntro();
    expect(g.seen().sort()).toEqual(['soft-ground', 'something-later', 'stronger-stuff']);
  });
});

describe('AC-M23-05: when a pass unlocks a material', () => {
  const unlocked = (g: NewGame) => {
    expect('unlock' in g, 'the game says what a result unlocked').toBe(true);
    if (g.badgeCard) g.closeBadge(); // Revised 2026-12-25 (the user's play-test: AC-M23-24): the badge comes first
    return g.unlock?.unlock ?? null;
  };

  it('AC-M23-05: the first pass of Wider gap unlocks steel, and of River crossing cable; a pass with help counts', () => {
    for (const [id, material] of [[GAP, 'steel'], [RIVER, 'cable']] as const)
      for (const design of [kept(id), helped(kept(id))]) {
        const { game } = openOn(id);
        expect(unlocked(game)).toBeNull();
        expect(run(game, design), 'fixture check').toMatchObject({ passed: true, firstPass: true });
        expect(unlocked(game), id).toBe(material);
        game.openReplay();
        game.closeReplay();
        expect(unlocked(game), 'after the replay').toBe(material);
        game.leaveResult('back');
        expect(unlocked(game), 'gone with the result').toBeNull();
        expect(run(game, design).passed, 'fixture check').toBe(true);
        expect(unlocked(game), 'not a second time').toBeNull();
      }
  });

  it('AC-M23-05: not when you’re over budget or lose, and then the first real pass still has it', () => {
    const { game } = openOn(RIVER);
    expect(run(game, inSteel(kept(RIVER), 99)), 'fixture check').toMatchObject({ outcome: 'win', passed: false });
    expect(unlocked(game), 'over budget').toBeNull();
    expect(run(game, roadOnly(kept(RIVER))).outcome, 'fixture check').toBe('lose');
    expect(unlocked(game), 'a loss').toBeNull();
    run(game, RIVER_BRIDGES[6212]);
    expect(unlocked(game)).toBe('cable');
  });

  it('AC-M23-05: not when the level, or the next one, is already passed', () => {
    for (const passed of [GAP, STEEL]) {
      const { game } = openOn(GAP, { levels: { [passed]: savedRecord(1, null) } });
      expect(run(game, kept(GAP)).passed, 'fixture check').toBe(true);
      expect(unlocked(game), `${passed} passed before`).toBeNull();
    }
  });

  it('AC-M23-05: no other level unlocks one, nor does the pass that opens the stone bridges', () => {
    for (const id of ['first-crossing', STEEL, 'soft-ground', 'cable-stays', 'marsh', 'heavy-river']) {
      const { game } = openOn(id);
      const r = run(game, kept(id));
      expect(r, `fixture check: ${id}`).toMatchObject({ passed: true, firstPass: true });
      if (id === 'heavy-river') expect(r.packOpened, 'fixture check').toBe('Bridges of the world');
      expect(unlocked(game), id).toBeNull();
    }
  });
});

describe('AC-M23-06: old saves, and what the cards never do', () => {
  it('AC-M23-06: a save from before M23 loads as it is, writes nothing on the way in, and passed levels show nothing', () => {
    const passed = Object.fromEntries(IDS.slice(0, 8).map((id) => [id, savedRecord(2, null)]));
    const g = gameOn({ levels: passed });
    const text = g.data.get(PROGRESS_KEY);
    for (const id of IDS.slice(0, 8)) {
      open(g.game, id);
      expect([up(g.game), g.game.unlock, g.game.discovery], id).toEqual([null, null, null]);
    }
    open(g.game, 'stone-arch');
    // Revised 2026-12-29 (M27: the Stone arch's card is now a walkthrough; the user agreed)
    expect([g.game.demoShown, g.game.demoKind], 'fixture check: a level not passed yet has its walkthrough').toEqual([true, 'stone']);
    expect(g.data.get(PROGRESS_KEY)).toBe(text);
    expect(g.data.has(SEEN_KEY)).toBe(false);
  });

  it('AC-M23-06: a card never counts as a hint or marks a pass as assisted: the same bridge gets the same result with the card asked for, closed and left up', () => {
    const play = (before: (g: NewGame) => void) => {
      const g = openOn(RIVER);
      before(g.game);
      const { ...result } = run(g.game, RIVER_BRIDGES[6212]);
      return { result, save: g.data.get(PROGRESS_KEY), levels: g.game.levelList(), best: g.game.bestLine, hints: g.game.hintsRevealed(), assisted: g.game.visitAssisted };
    };
    const seen = play((g) => g.closeIntro());
    expect(seen.result, 'fixture check').toMatchObject({ passed: true, stars: 3, assisted: false, hintsUsed: 0, cost: 6212 });
    expect(play(() => {}), 'left up').toEqual(seen);
    expect(play((g) => (g.closeIntro(), g.askIntro())), 'asked for').toEqual(seen);
  });
});
