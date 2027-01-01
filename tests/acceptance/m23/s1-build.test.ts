// M23 slice 1: buying a pier, asking what a support is, and the discovery, in a real game (AC-M23-07, 08, 09). Contract: support/game.ts,
// and `drawnStructure(game, camera).piers[i].tag` says "Buy $2,150" in Build and "Pier $2,150" otherwise.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { drawnStructure } from '../../../src/render/structure';
import { pierTapAreas } from '../../../src/ui/pier-taps';
import { waterLineOf } from '../../../src/core/moods';
import { cameraFor } from '../m16/support/m16b';
import { RIVER, savedRecord } from '../m17/support/engineer';
import { gameOn, open, openOn, piece, pressAt, run, SEEN_KEY, upTo, type NewGame } from './support/game';
import { supportText, WORDS } from './support/words';

const HEAVY = 'heavy-river';
/** One road piece and no pier: the truck falls, and every tag is still there. */
const BARE = { schemaVersion: 1, joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' }] };
/** Below the build area, in River crossing's middle pier's column. */
const IN_THE_WATER = { x: 8.3, y: -5 };

describe('AC-M23-07: buying a pier', () => {
  for (const [id, view] of [[RIVER, 'laptop'], [HEAVY, 'ipad']] as const)
    it(`AC-M23-07: ${id}: the tags say "Buy" in Build and "Pier" during a test, beside the result and in the replay, each the same size in the same place`, () => {
      const { game } = openOn(id);
      const camera = cameraFor(id, view);
      const piers = () => drawnStructure(game, camera).piers;
      const slots = game.level.pierSlots!;
      const words = (verb: string) => slots.map((s) => `${verb} $${s.cost.toLocaleString('en-US')}`);
      const build = piers();
      expect(build.map((p) => p.tag)).toEqual(words('Buy'));
      expect(build.map((p) => p.depthTag), 'over the water').toEqual(slots.map((s) => expect.stringMatching(new RegExp(`^${s.water} m of water$`))));
      const others: [string, () => void][] = [
        ['a test', () => (game.editor.restore(structuredClone(BARE) as never), game.startTest())],
        ['the result', () => {
          for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
          game.finishTest();
        }],
        ['the replay', () => game.openReplay()],
      ];
      for (const [when, go] of others) {
        go();
        expect(piers().map((p) => p.tag), when).toEqual(words('Pier'));
        expect(piers().map((p) => p.tagBox), `${when}: the same boxes`).toEqual(build.map((p) => p.tagBox));
      }
      game.leaveResult('back');
      expect(piers().map((p) => p.tag), 'back in Build').toEqual(words('Buy'));
    });

  it('AC-M23-07: Stone viaduct’s tags say "Buy" too', () => {
    const { game } = openOn('stone-viaduct', { levels: { 'stone-arch': savedRecord(1, null) } });
    expect(drawnStructure(game, cameraFor(HEAVY, 'laptop')).piers.map((p) => p.tag)).toEqual(Array(4).fill('Buy $1,700'));
  });

  it('AC-M23-07: buying always says so: what to do next when nothing is at the pier’s top, and today’s words when a joint is; undo takes it back', () => {
    const { game } = openOn(RIVER);
    const buy = () => {
      game.builder.message = null;
      pressAt(game, IN_THE_WATER);
      return (game.builder.message as { text: string } | null)?.text;
    };
    expect(buy()).toBe(WORDS.pierBought);
    expect(game.editor.isPierBought('P1')).toBe(true);
    expect(drawnStructure(game, cameraFor(RIVER, 'laptop')).piers.find((p) => p.id === 'P1')!.tag, 'the tag goes').toBeNull();
    game.builder.undo();
    expect(game.editor.isPierBought('P1'), 'undone').toBe(false);
    piece(game, { x: 6, y: 0 }, { x: 8, y: 0 }, 'road');
    expect(buy()).toBe('Pier bought. Your joint at its top is now attached to it.');
    expect(game.editor.isPierBought('P1')).toBe(true);
  });

  it('AC-M23-07: where you can tap is as it was: the column and the tag, whatever the tag says (AC-M16-11)', () => {
    const { game } = openOn(HEAVY);
    const areas = () => pierTapAreas(game.level, waterLineOf(game.level), 1 / 40);
    const before = areas();
    for (const s of game.level.pierSlots!) expect(before.find((a) => a.id === s.id)!.rects.length, 'fixture check').toBeGreaterThan(0);
    run(game, BARE);
    expect(areas()).toEqual(before);
  });
});

describe('AC-M23-08: tap a support to ask what it is', () => {
  const card = (g: NewGame) => (g.supportCard ? `${g.supportCard.title} ${g.supportCard.text}` : null);
  /** The level's own card closed, and the Level 1 guide skipped: one thing shows at a time (AC-M23-17). */
  const quiet = (id: string) => {
    const { game } = openOn(id);
    game.closeIntro();
    if (game.tourShown) game.askTour(false);
    return game;
  };

  it('AC-M23-08: a soft support says what it holds on that level, and a rock one that it won’t pull out', () => {
    for (const [id, at, words] of [
      ['soft-ground', { x: 0, y: -2 }, supportText('soft', false, 32)],
      ['marsh', { x: 16, y: 0 }, supportText('soft', false, 28)], // B-035 revision: was 30
      ['last-crossing', { x: 0, y: 0 }, supportText('soft', false, 50)],
      ['marsh', { x: -1, y: 5 }, supportText('rock', false)],
      ['first-crossing', { x: 8, y: 0 }, supportText('rock', false)],
    ] as const) {
      const game = quiet(id);
      game.builder.setTool('select');
      expect(card(game), 'nothing yet').toBeNull();
      pressAt(game, at);
      expect(card(game), id).toBe(words);
    }
  });

  it('AC-M23-08: a pier you’ve bought has its own card, at its top and in the water; one you haven’t bought has none', () => {
    for (const touch of [false, true]) {
      const game = quiet(RIVER);
      game.builder.pointerType = touch ? 'touch' : 'mouse';
      game.builder.setTool('select');
      pressAt(game, IN_THE_WATER);
      expect(card(game), 'not bought').toBeNull();
      game.editor.buyPier('P1');
      for (const at of [IN_THE_WATER, { x: 8, y: 0 }]) {
        pressAt(game, at);
        expect(card(game)).toBe(supportText('pier', touch));
        pressAt(game, { x: 2, y: 3 });
        expect(card(game), 'closed by a press on nothing').toBeNull();
      }
    }
  });

  it('AC-M23-08: selecting something else closes it, and your own joints and pieces have none', () => {
    const game = quiet('soft-ground');
    piece(game, { x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    game.builder.setTool('select');
    pressAt(game, { x: 0, y: -2 });
    expect(card(game)).not.toBeNull();
    pressAt(game, { x: 2, y: 0 });
    expect([game.builder.selection?.kind, card(game)], 'a joint of yours').toEqual(['joint', null]);
    pressAt(game, { x: 0, y: -2 });
    pressAt(game, { x: 1, y: 0 });
    expect([game.builder.selection?.kind, card(game)], 'a piece').toEqual(['member', null]);
  });

  it('AC-M23-08: with Build and Erase a press does what it does today, with no card', () => {
    const game = quiet('soft-ground');
    pressAt(game, { x: 0, y: -2 });
    expect([game.builder.placing?.from, card(game)], 'Build starts a piece').toEqual([{ x: 0, y: -2 }, null]);
    game.builder.cancel();
    game.builder.setTool('erase');
    pressAt(game, { x: 0, y: -2 });
    expect([game.builder.selection, card(game)], 'Erase leaves a support alone').toEqual([null, null]);
    game.builder.setTool('select');
    pressAt(game, { x: 0, y: -2 });
    expect(card(game), 'fixture check: Select shows it').not.toBeNull();
    game.builder.setTool('erase');
    expect(card(game), 'and changing tool closes it').toBeNull();
  });

  it('AC-M23-08: it isn’t there during a test', () => {
    const game = quiet(RIVER);
    game.editor.restore(structuredClone(BARE) as never);
    game.builder.setTool('select');
    pressAt(game, { x: 0, y: 0 });
    expect(card(game)).toBe(supportText('rock', false));
    game.startTest();
    expect(card(game)).toBeNull();
  });
});

describe('AC-M23-09: the discovery', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const LOW = [{ x: 0, y: -2 }, { x: 1, y: -1 }] as const;
  const LOW_2 = [{ x: 8, y: -2 }, { x: 7, y: -1 }] as const;
  /** Soft ground with its card closed and no message showing. */
  const quiet = (id = 'soft-ground', setup = {}) => {
    const g = openOn(id, setup);
    if (g.game.introShown) g.game.closeIntro();
    return g;
  };

  it('AC-M23-09: your first piece with an end below the road is a discovery, for 4 seconds, once ever', () => {
    const g = quiet();
    piece(g.game, { x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    piece(g.game, { x: 0, y: 0 }, { x: 1, y: 1 });
    expect(g.game.discovery, 'on the road or above it').toBeNull();
    expect(g.seen()).not.toContain('discovery');
    piece(g.game, ...LOW);
    expect(LOW, 'the burst is at an end of it').toContainEqual(g.game.discovery);
    expect(g.seen()).toContain('discovery');
    vi.advanceTimersByTime(3_900);
    expect(g.game.discovery).not.toBeNull();
    vi.advanceTimersByTime(200);
    expect(g.game.discovery, 'after 4 seconds').toBeNull();
    piece(g.game, ...LOW_2);
    expect(g.game.discovery, 'once').toBeNull();
    const again = openOn('soft-ground', { stored: { [SEEN_KEY]: g.data.get(SEEN_KEY)! } }).game;
    piece(again, ...LOW);
    expect(again.discovery, 'nor after a reload').toBeNull();
  });

  it('AC-M23-09: a piece from a low support up to the road counts too, and the burst is at its low end, whichever end you start at', () => {
    for (const [from, to] of [[LOW[0], { x: 0, y: 0 }], [{ x: 0, y: 0 }, LOW[0]]] as const) {
      const { game } = quiet();
      piece(game, from, to);
      expect(game.discovery).toEqual(LOW[0]);
    }
  });

  it('AC-M23-09: it can be on any main level, wherever it happens first', () => {
    for (const id of ['wider-gap', RIVER, 'marsh', 'the-canyon']) {
      // Soft ground isn't passed, so a later level is open here because it has a star of its own (AC-M11-15).
      const { game } = gameOn({ levels: { ...upTo(id), 'soft-ground': savedRecord(0, null), [id]: savedRecord(1, null) } });
      open(game, id);
      piece(game, { x: 0, y: 0 }, { x: 1, y: -1 });
      expect(game.discovery, id).toEqual({ x: 1, y: -1 });
    }
  });

  it('AC-M23-09: never on the stone levels, a custom level or the sandbox, nor once you’ve passed Soft ground', () => {
    const none = (game: NewGame, what: string) => {
      piece(game, { x: 0, y: 0 }, { x: 1, y: -1 }, game.level.materials.includes('wood') ? 'wood' : 'masonry');
      expect(game.discovery, what).toBeNull();
    };
    const stone = gameOn({ levels: { ...upTo('stone-arch'), 'soft-ground': savedRecord(0, null), 'last-crossing': savedRecord(1, null) } });
    open(stone.game, 'stone-arch');
    stone.game.closeIntro();
    none(stone.game, 'the Stone arch');
    const { game } = quiet();
    const { level } = game;
    game.openSandbox();
    none(game, 'the sandbox');
    game.openCustom(level);
    none(game, 'a custom level');
    none(quiet(RIVER).game, 'Soft ground passed');
    none(quiet('soft-ground', { levels: { 'soft-ground': { ...savedRecord(1, null), ownStars: 0, assistedStars: 1 } } }).game, 'passed with help');
  });

  it('AC-M23-09: a loaded solution, a saved bridge, an undo and a redo aren’t discoveries', () => {
    const g = quiet();
    const { game } = g;
    game.visitAssisted = true;
    game.guide = 'full';
    game.loadSolution();
    expect(game.editor.design.origin, 'fixture check: loaded').toBe('solution');
    game.builder.undo();
    game.builder.redo();
    expect(game.discovery).toBeNull();
    game.back();
    open(game, 'soft-ground');
    expect(game.editor.design.joints.some((j) => j.y < 0) || game.editor.design.members.some((m) => ['A3', 'A4'].includes(m.a) || ['A3', 'A4'].includes(m.b)), 'fixture check: the saved bridge goes below the road').toBe(true);
    expect([game.discovery, g.seen().includes('discovery')]).toEqual([null, false]);
  });

  it('AC-M23-09: another message, or the Level 1 guide, makes it wait for the next piece', () => {
    const { game } = quiet();
    // M23 revision (AC-M23-17, 82): the two pieces mirror each other. Mirror has been used, so its introduction stays away.
    for (let i = 0; i < 2; i++) game.builder.toggleMirror();
    game.builder.say('Something else.');
    piece(game, ...LOW);
    expect(game.discovery, 'a message is showing').toBeNull();
    vi.advanceTimersByTime(3_500);
    expect(game.discovery, 'it doesn’t turn up by itself').toBeNull();
    piece(game, ...LOW_2);
    expect(game.discovery, 'the next piece').not.toBeNull();

    const one = openOn('first-crossing').game;
    for (let i = 0; i < 2; i++) one.builder.toggleMirror(); // M23 revision, as above
    one.startTour();
    expect(one.tourShown, 'fixture check: the guide is on').toBe(true);
    piece(one, ...LOW);
    expect(one.discovery, 'the guide is showing').toBeNull();
    one.askTour(false);
    piece(one, ...LOW_2);
    expect(one.discovery, 'the guide skipped').not.toBeNull();
  });

  it('AC-M23-09: with Mirror on, two pieces go in and it’s one discovery', () => {
    const { game } = quiet();
    game.editor.mirror = true;
    piece(game, ...LOW);
    expect(game.editor.design.members, 'fixture check').toHaveLength(2);
    expect(game.discovery!.y).toBeLessThan(0);
  });

  it('AC-M23-09: it counts as no hint, and changes no cost', () => {
    const [found, not] = [quiet(), quiet('soft-ground', { stored: { [SEEN_KEY]: 'discovery' } })];
    for (const g of [found, not]) piece(g.game, ...LOW);
    expect([found.game.discovery === null, not.game.discovery === null], 'fixture check').toEqual([false, true]);
    const state = (g: typeof found) => [g.game.editor.cost(), g.game.hintsRevealed(), g.game.visitAssisted, g.game.editor.design, g.game.levelList()];
    expect(state(found)).toEqual(state(not));
  });
});
