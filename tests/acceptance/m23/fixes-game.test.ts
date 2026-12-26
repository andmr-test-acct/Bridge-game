// M23's play-test fixes, the logic half (AC-M23-20 to 30). Contract: support/game.ts. The screen is fixes-*.spec.ts.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import type { Vec2 } from '../../../src/core/geometry';
import { DEMO_SECONDS, demoAt, PART, stillOf } from '../../../src/learning/demo';
import { demoFor, earnedWords, introOf, INTROS, WORDS } from '../../../src/learning/intros';
import type { FailureMode, SimResult } from '../../../src/physics/dynamic/simulation';
import { rain, RAIN_SECONDS } from '../../../src/render/celebration';
import { failureLine } from '../../../src/scoring/banner';
import { engineerText } from '../../../src/scoring/engineer';
import { COST_IDS, helped, kept, RIVER, RIVER_BRIDGES, roadOnly, savedRecord } from '../m17/support/engineer';
import { gameOn, open, openOn, piece, pressAt, run, SEEN_KEY, upTo, type Setup, type Slice2Game } from './support/game';
import { FIXES, SLICE_2, WORDS as SAID } from './support/words';

const FIRST = 'first-crossing';
const GAP = 'wider-gap';
const on = (id: string, setup: Setup = {}) => {
  const g = openOn(id, setup);
  return { ...g, game: g.game as Slice2Game };
};
const seen = (...ids: string[]) => ({ stored: { [SEEN_KEY]: ids.join() } });

describe('AC-M23-20: the demo, a part at a time', () => {
  it('AC-M23-20: each part ends on a picture of its own, which is also its still one; the bridge is 1 m high', () => {
    expect(DEMO_SECONDS).toBe(3 * PART);
    const ends = [0, 1, 2].map((part) => demoAt(stillOf(part)));
    expect(ends.map((f) => f.part)).toEqual([0, 1, 2]);
    expect(ends.map((f) => f.design.members.length), 'Undo takes a step back and Redo brings it back').toEqual([10, 8, 10]);
    for (const [i, f] of ends.entries()) {
      const heights = new Set(f.design.joints.map((j) => j.y));
      expect([...heights].sort(), `part ${i + 1}`).toEqual([0, 1]);
    }
  });
});

describe('AC-M23-21: the words', () => {
  it('AC-M23-21: the demo’s title and buttons, and "Tap" and "Tap Cancel" by touch', () => {
    expect([WORDS.demoTitle, WORDS.back]).toEqual([FIXES.demoTitle, SLICE_2.demoButtons.back]);
    expect(WORDS.demo.map((d) => demoFor(d.text, 'mouse'))).toEqual(SLICE_2.demo.map(([, text]) => text));
    for (const pointer of ['touch', 'pen']) expect(WORDS.demo.map((d) => demoFor(d.text, pointer)), pointer).toEqual(FIXES.demoByTouch);
  });

  it('AC-M23-21: the cards for a material you’ve earned, and one for a material nobody has written about', () => {
    expect(earnedWords(introOf('stronger-stuff')!)).toEqual(FIXES.earned.steel);
    expect(earnedWords(introOf('cable-stays')!)).toEqual(FIXES.earned.cable);
    const bamboo = { level: 'x', introduces: ['material:bamboo'], unlock: 'bamboo', title: 'Bamboo', text: 'It bends.', picture: '' } as unknown as (typeof INTROS)[number];
    expect(earnedWords(bamboo)).toEqual({ title: "Well done! You've unlocked bamboo.", text: "It's yours from now on. Try it on the next level." });
  });

  it('AC-M23-21: every card’s text is at most 140 characters', () => {
    for (const card of INTROS) expect(card.text.length, card.level).toBeLessThanOrEqual(140);
  });
});

/** Road in 2 m pieces with a triangle on each, `high` m up, and the tops joined. */
function trussOf(span: number, high: number): Design {
  const joints: Design['joints'] = [];
  const members: Design['members'] = [];
  const road = (x: number) => (x === 0 ? 'A1' : x === span ? 'A2' : `R${x}`);
  const add = (a: string, b: string, material: 'road' | 'wood') => members.push({ id: `M${members.length + 1}`, a, b, material });
  for (let x = 0; x < span; x += 2) {
    if (x) joints.push({ id: road(x), x, y: 0 });
    joints.push({ id: `T${x}`, x: x + 1, y: high });
    add(road(x), road(x + 2), 'road');
    add(road(x), `T${x}`, 'wood');
    add(`T${x}`, road(x + 2), 'wood');
    if (x) add(`T${x - 2}`, `T${x}`, 'wood');
  }
  return { schemaVersion: 1, joints, members };
}

describe('AC-M23-22: the first bridge is lower, so the second has to be taller', () => {
  for (const pointer of ['mouse', 'touch'] as const)
    it(`AC-M23-22: ${pointer}: following the marks from the bare road to the end gives a $1,666 bridge with three stars and the badge`, () => {
      const { game } = on(FIRST);
      game.builder.pointerType = pointer;
      game.startTour();
      game.builder.layRoad();
      game.startTest();
      for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
      game.finishTest();
      expect(game.result!.outcome, 'fixture check: a bare road falls').toBe('lose');
      game.leaveResult('back');
      game.builder.setMaterial('wood');
      const tops = new Set<number>();
      for (let i = 0; i < 40; i++) {
        const { marks } = game.tourStep();
        const next = marks.find((m) => m.state === 'next');
        if (!next) break;
        if (next.y) tops.add(next.y);
        pressAt(game, { x: next.x, y: next.y });
      }
      expect([...tops], 'every top is 1 m above the road').toEqual([1]);
      expect([game.editor.design.members.length, game.editor.cost()]).toEqual([15, 1666]);
      expect(run(game, game.editor.design as never)).toMatchObject({ passed: true, stars: 3, cost: 1666 });
      expect(game.engineerLine).toBe("Engineer's badge earned!");
    });

  it('AC-M23-22: as high as that, Wider gap’s bridge falls because a piece on top is squeezed; at 1.5 m it holds', () => {
    expect(run(on(FIRST).game, trussOf(8, 1) as never), 'fixture check: the guide’s bridge').toMatchObject({ passed: true, cost: 1666 });
    const { game } = on(GAP);
    expect(run(game, trussOf(12, 1) as never)).toMatchObject({ outcome: 'lose', failure: { mode: 'buckling' }, banner: 'The top of your bridge was squeezed too hard and gave way.' });
    expect(run(game, trussOf(12, 1.5) as never)).toMatchObject({ passed: true, cost: 2782 });
  });
});

describe('AC-M23-23: the engineer’s line', () => {
  it('AC-M23-23: the gap in the new words; the badge’s lines are as they were', () => {
    expect(engineerText(1666, 3, false, null, 1821)).toBe(FIXES.gap.replace('{n}', '$155'));
    expect(engineerText(1666, 3, false, 1821, 1666)).toBe("Engineer's badge earned!");
    expect(engineerText(1666, 3, false, 1666, 1666)).toBe("Engineer's badge");
  });
});

describe('AC-M23-24: the badge’s card', () => {
  const { title, text, first, next, great } = FIXES.badge;
  const gone = (g: Slice2Game) => (g.leaveResult('back'), g.badgeCard);

  it('AC-M23-24: the first badge of all says what a badge is; the next ones don’t', () => {
    const { game } = on(FIRST);
    expect(game.badgeCard).toBeNull();
    run(game, kept(FIRST));
    expect(game.badgeCard).toEqual({ title, text: first, button: great });
    game.leaveResult('next');
    expect([game.level.id, game.badgeCard]).toEqual([GAP, null]);
    game.closeDemo();
    run(game, kept(GAP));
    expect(game.badgeCard).toEqual({ title, text, button: next });
  });

  it('AC-M23-24: only the pass that earns it: not a dearer one, a later one, one with help, a loss, nor in the sandbox', () => {
    const { game } = on(RIVER);
    run(game, roadOnly(kept(RIVER)));
    expect(game.badgeCard, 'a loss').toBeNull();
    run(game, helped(kept(RIVER)));
    expect([game.result!.passed, game.badgeCard], 'with help').toEqual([true, null]);
    game.back();
    open(game, RIVER);
    run(game, RIVER_BRIDGES[6392]);
    expect(game.badgeCard, 'dearer').toBeNull();
    run(game, kept(RIVER));
    expect(game.badgeCard?.text, 'on a later pass of the level').toBe(first);
    expect(gone(game), 'gone with the result').toBeNull();
    run(game, kept(RIVER));
    expect(game.badgeCard, 'you have it already').toBeNull();
    const sandbox = gameOn({ levels: upTo(RIVER) }).game as Slice2Game;
    sandbox.openCustom(game.level);
    run(sandbox, kept(RIVER));
    expect([sandbox.result!.passed, sandbox.badgeCard], 'a custom level').toEqual([true, null]);
  });

  it('AC-M23-24: main and world levels have one', () => {
    for (const id of COST_IDS) {
      const { game } = on(id);
      run(game, kept(id));
      expect(game.badgeCard?.title, id).toBe(title);
    }
  });

  it('AC-M23-24: the badge first, then what it unlocked, once each; the replay keeps their turn', () => {
    const { game } = on(GAP, seen('demo'));
    run(game, kept(GAP));
    expect([!!game.badgeCard, game.unlock]).toEqual([true, null]);
    game.openReplay();
    game.closeReplay();
    expect(!!game.badgeCard).toBe(true);
    game.closeBadge();
    expect([game.badgeCard, game.unlock?.unlock]).toEqual([null, 'steel']);
  });

  it('AC-M23-24: on level 1 the guide’s last card is still to come when the badge’s is closed', () => {
    const { game } = on(FIRST);
    run(game, kept(FIRST));
    expect(!!game.badgeCard).toBe(true);
    game.closeBadge();
    expect([game.badgeCard, game.tourShown, game.tourStep().id]).toEqual([null, true, 'done']);
  });

  it('AC-M23-24: on a world level the real bridge’s card waits for it too, so there’s one card at a time', () => {
    const { game } = on('stone-arch');
    run(game, kept('stone-arch'));
    expect([!!game.badgeCard, game.cardView]).toEqual([true, null]);
    game.closeBadge();
    expect(game.cardView, 'a first pass: it comes now').toEqual({ levelId: 'stone-arch', from: 'result' });
    const later = on('stone-arch', { levels: { 'stone-arch': savedRecord(1, null) } }).game;
    run(later, kept('stone-arch'));
    later.closeBadge();
    expect(later.cardView, 'a later pass: as before, only when you ask').toBeNull();
    later.openCard('stone-arch', 'result');
    expect(later.cardView).not.toBeNull();
  });
});

describe('AC-M23-26: what falls', () => {
  const [W, H] = [1366, 768];
  const shapes = (what: Parameters<typeof rain>[0]) => new Set(Array.from({ length: 25 }, (_, i) => rain(what, i / 10, W, H)).flat().map((p) => p.shape));

  it('AC-M23-26: small pieces of the material you’ve earned, or hard hats and ribbons for the badge, among the paper', () => {
    expect([...shapes('steel')].sort()).toEqual(['beam', 'bolt', 'paper']);
    expect([...shapes('cable')].sort()).toEqual(['loop', 'paper']);
    expect([...shapes('badge')].sort()).toEqual(['hat', 'paper', 'ribbon']);
    const badge = rain('badge', 1.2, W, H);
    expect(badge.filter((p) => p.shape === 'hat').every((p) => p.colour === '#f5a623'), 'gold hats').toBe(true);
    expect(badge.filter((p) => p.shape === 'ribbon').every((p) => p.colour === '#5a2d82'), 'purple ribbons').toBe(true);
  });

  it('AC-M23-26: across the whole scene, for about 2.5 seconds, then nothing; the same each time', () => {
    expect(RAIN_SECONDS).toBeGreaterThanOrEqual(2);
    expect(RAIN_SECONDS).toBeLessThanOrEqual(3);
    for (const [w, h] of [[W, H], [1024, 768]]) {
      const middle = rain('steel', RAIN_SECONDS / 2, w, h);
      for (let i = 0; i < 4; i++) expect(middle.filter((p) => Math.floor((4 * p.x) / w) === i).length, `quarter ${i + 1} across`).toBeGreaterThan(3);
      expect(Math.max(...middle.map((p) => p.y)) - Math.min(...middle.map((p) => p.y)), 'from top to bottom').toBeGreaterThan(h / 2);
      expect(rain('steel', RAIN_SECONDS - 0.05, w, h).length, 'the last few').toBeLessThan(15);
      for (const t of [RAIN_SECONDS, RAIN_SECONDS + 5]) expect(rain('steel', t, w, h), `${t} s`).toEqual([]);
    }
    expect(rain('cable', 1, W, H)).toEqual(rain('cable', 1, W, H));
  });

  it('AC-M23-26: each piece only ever falls', () => {
    const at = (t: number) => new Map(rain('badge', t, W, H).map((p) => [p.x, p.y]));
    const [a, b] = [at(1), at(1.1)];
    let both = 0;
    for (const [x, y] of a)
      if (b.has(x)) {
        both++;
        expect(b.get(x)!).toBeGreaterThan(y);
      }
    expect(both, 'fixture check').toBeGreaterThan(20);
  });
});

describe('AC-M23-27: a card comes once', () => {
  it('AC-M23-27: Test closes it and saves that; it isn’t back in Build, on the next visit or after a reload', () => {
    const g = on('stronger-stuff');
    expect([g.game.introShown?.level, g.seen()], 'opening the level saves nothing').toEqual(['stronger-stuff', []]);
    run(g.game, roadOnly(kept('stronger-stuff')));
    expect(g.seen()).toEqual(['stronger-stuff']);
    g.game.leaveResult('back');
    expect(g.game.introShown).toBeNull();
    expect([g.game.builder.tool, g.game.builder.material], 'it isn’t "Try it"').toEqual(['build', 'road']);
    g.game.back();
    open(g.game, 'stronger-stuff');
    expect(g.game.introShown).toBeNull();
    expect(on('stronger-stuff', seen(...g.seen())).game.introShown).toBeNull();
    g.game.askIntro();
    expect(g.game.introShown?.level, 'What’s new here? brings it back').toBe('stronger-stuff');
    run(g.game, roadOnly(kept('stronger-stuff')));
    g.game.leaveResult('back');
    expect(g.game.introShown, 'and Test closes that too').toBeNull();
  });

  it('AC-M23-27: Force Analysis only hides it, but Test from there closes it', () => {
    const g = on('soft-ground');
    g.game.analysis.setOpen(true);
    expect([g.game.introShown, g.seen()]).toEqual([null, []]);
    g.game.analysis.setOpen(false);
    expect(g.game.introShown?.level).toBe('soft-ground');
    g.game.analysis.setOpen(true);
    run(g.game, roadOnly(kept('soft-ground')));
    g.game.leaveResult('back');
    g.game.analysis.setOpen(false);
    expect([g.game.introShown, g.seen()]).toEqual([null, ['soft-ground']]);
  });

  it('AC-M23-27: on level 2, a test while the demo is up doesn’t use up the card you haven’t seen', () => {
    const g = on(GAP);
    run(g.game, roadOnly(kept(GAP)));
    g.game.leaveResult('back');
    expect(g.seen()).toEqual([]);
    g.game.closeDemo();
    expect(g.game.introShown?.level).toBe(GAP);
  });
});

describe('AC-M23-28: the rings', () => {
  it('AC-M23-28: River crossing rings every price tag, and each goes when that pier is bought', () => {
    const { game } = on(RIVER);
    expect([...game.introRings].sort()).toEqual(['P1', 'P2', 'P3']);
    game.editor.buyPier('P3');
    expect([...game.introRings].sort()).toEqual(['P1', 'P2']);
    game.builder.undo();
    expect(game.introRings).toHaveLength(3);
    game.closeIntro();
    expect(game.introRings).toEqual([]);
  });

  it('AC-M23-28: on Cable stays both go with the first cable from a high support, and nothing else; the card stays', () => {
    const { game } = on('cable-stays');
    const high = (id: string) => game.level.anchors.find((a) => a.id === id)!;
    const h2 = high('H2');
    expect([...game.introRings].sort()).toEqual(['H1', 'H2']);
    game.builder.layRoad();
    piece(game, high('H1'), { x: high('H1').x + 1, y: high('H1').y - 1 }, 'wood');
    expect(game.introRings, 'wood').toHaveLength(2);
    piece(game, h2, { x: h2.x - 2, y: h2.y - 2 }, 'cable');
    expect(game.introRings).toEqual([]);
    expect(game.introShown?.level).toBe('cable-stays');
  });
});

describe('AC-M23-29: a price tag always buys', () => {
  /** On the tag of a pier, below the water line, or on its column just below the build area. */
  const spots = (game: Slice2Game, id: string): Record<string, Vec2> => {
    const slot = game.level.pierSlots!.find((p) => p.id === id)!;
    return { 'its tag': { x: slot.x, y: -4.9 }, 'its column': { x: slot.x, y: game.level.buildArea.minY - 0.3 } };
  };
  const press = (game: Slice2Game, world: Vec2, pointerType: 'mouse' | 'touch') => {
    const at = { world, pxToWorld: 1 / 40, pointerType, onTags: true };
    game.builder.pointerDown(at);
    game.builder.pointerUp(at);
  };

  for (const pointer of ['mouse', 'touch'] as const)
    for (const card of [true, false])
      for (const where of ['its tag', 'its column'])
        it(`AC-M23-29: ${pointer}, ${card ? 'with the card up' : 'without a card'}: with a piece started, a press on ${where} puts the piece down and buys the pier`, () => {
          for (const id of ['P1', 'P2', 'P3']) {
            const { game } = on(RIVER, card ? {} : seen(RIVER));
            expect(!!game.introShown, 'fixture check').toBe(card);
            game.builder.setMaterial('wood');
            press(game, { x: 2, y: -1 }, pointer);
            press(game, { x: 3, y: -2 }, pointer);
            expect(game.builder.placing, 'fixture check: the chain goes on').not.toBeNull();
            press(game, spots(game, id)[where], pointer);
            expect([game.builder.placing, game.editor.isPierBought(id), game.editor.design.members.length], id).toEqual([null, true, 1]);
            expect(game.builder.message?.text, id).toBe(SAID.pierBought);
            expect(!!game.introShown, 'the card stays as it was').toBe(card);
            game.builder.undo();
            expect([game.editor.isPierBought(id), game.editor.design.members.length], 'one step to undo').toEqual([false, 1]);
          }
        });

  it('AC-M23-29: inside the build area a press still builds, over a pier’s place too; and a piece started never sells a pier', () => {
    const { game } = on(RIVER);
    const { x } = game.level.pierSlots!.find((p) => p.id === 'P2')!;
    game.builder.setMaterial('wood');
    press(game, { x: x - 1, y: -1 }, 'mouse');
    press(game, { x, y: -2 }, 'mouse');
    expect([game.editor.isPierBought('P2'), game.editor.design.members.length]).toEqual([false, 1]);
    press(game, spots(game, 'P2')['its tag'], 'mouse');
    expect(game.editor.isPierBought('P2'), 'fixture check: bought').toBe(true);
    press(game, { x: x + 2, y: -1 }, 'mouse');
    press(game, spots(game, 'P2')['its column'], 'mouse');
    expect(game.editor.isPierBought('P2')).toBe(true);
  });
});

describe('AC-M23-30: after a fall, plain words', () => {
  const at = new Map<string, Vec2>(Object.entries({ L: { x: 0, y: 0 }, M: { x: 2, y: 0 }, R: { x: 4, y: 0 }, T1: { x: 1, y: 1 }, T2: { x: 3, y: 1.25 }, T3: { x: 1, y: 3 }, B1: { x: 1, y: -1 }, B2: { x: 3, y: -1 }, B3: { x: 1, y: -3 } }));
  const line = (a: string, b: string, material: string, mode: FailureMode) => {
    const members = [
      { id: 'D1', a: 'L', b: 'M', material: 'road' },
      { id: 'D2', a: 'M', b: 'R', material: 'road' },
      { id: 'X', a, b, material },
    ] as Design['members'];
    const failure = { memberId: 'X', anchorId: null, material, mode, utilisation: 1.337, vehicleXRatio: 0.62 } as unknown as SimResult['failure'];
    const result = { outcome: 'lose', reason: 'vehicle_fell', duration: 3, peakUtilisation: {}, maxDeflection: 0, broken: [], failure } as SimResult;
    return failureLine(result, [{ id: 'truck', state: 'driving' }], (id) => id, { members, at, road: 0 });
  };
  const SQUEEZED = 'was squeezed too hard and gave way.';
  const PULLED = 'was stretched too far and snapped.';

  const PIECES: [what: string, a: string, b: string, material: string, says: string][] = [
    ['a flat piece on top', 'T1', 'T2', 'wood', 'The top of your bridge'],
    ['the same drawn the other way, in steel', 'T2', 'T1', 'steel', 'The top of your bridge'],
    ['a slope up from the road', 'L', 'T1', 'wood', 'One of the slanted pieces'],
    ['a steep piece with both ends above the road', 'T3', 'T2', 'steel', 'One of the slanted pieces'],
    ['a post above the road', 'T1', 'T3', 'wood', 'One of the upright pieces'],
    ['a flat piece below', 'B1', 'B2', 'wood', 'A piece below the road'],
    ['a post below', 'B3', 'B1', 'steel', 'A piece below the road'],
    ['a prop from below up to the road', 'B1', 'M', 'wood', 'One of the slanted pieces'],
    ['a wood piece lying along the road', 'L', 'R', 'wood', 'A piece beside the road'],
    ['the same in steel', 'R', 'M', 'steel', 'A piece beside the road'],
    ['the road', 'L', 'R', 'road', 'The road'],
    ['a cable', 'T3', 'R', 'cable', 'A cable'],
    ['a stone', 'B1', 'B2', 'masonry', 'A stone'],
  ];
  it.each(PIECES)('AC-M23-30: %s', (_, a, b, material, says) => {
    expect(line(a, b, material, 'tension')).toBe(`${says} ${PULLED}`);
    for (const mode of ['buckling', 'compression'] as const) expect(line(a, b, material, mode), mode).toBe(`${says} ${SQUEEZED}`);
  });

  it('AC-M23-30: above and below are from your own road, where it rises', () => {
    const over = new Map<string, Vec2>(Object.entries({ L: { x: 0, y: 0 }, M: { x: 2, y: 2 }, R: { x: 4, y: 0 }, P: { x: 1.5, y: 0.5 }, Q: { x: 2.5, y: 0.5 } }));
    const members = [{ id: 'D1', a: 'L', b: 'M', material: 'road' }, { id: 'D2', a: 'M', b: 'R', material: 'road' }, { id: 'X', a: 'P', b: 'Q', material: 'wood' }] as Design['members'];
    const result = { outcome: 'lose', reason: 'vehicle_fell', failure: { memberId: 'X', anchorId: null, material: 'wood', mode: 'tension' } } as unknown as SimResult;
    expect(failureLine(result, [], (id) => id, { members, at: over, road: 0 })).toBe(`A piece below the road ${PULLED}`);
  });

  it('AC-M23-30: real falls, on every level with a bare road: no percentage and no member number, and the soft support', () => {
    const said = new Set<string>();
    for (const id of COST_IDS) {
      const { game } = on(id);
      // Everything in wood where it was steel: weaker, so more of them break.
      const weak = structuredClone(kept(id)) as unknown as Design;
      for (const m of weak.members) if (m.material === 'steel') m.material = 'wood';
      for (const design of [weak, roadOnly(kept(id))]) {
        const { banner, outcome, failure } = run(game, design as never);
        if (outcome === 'win') continue;
        said.add(banner!);
        expect(banner, id).not.toMatch(/\d|%/);
        if (failure?.anchorId) expect(banner).toBe('A soft ground support carried too much and pulled out.');
        else if (failure?.memberId) expect(banner).toMatch(/^(The top of your bridge|The road|A piece (below|beside) the road|One of the (slanted|upright) pieces|A cable|A stone) was (squeezed too hard and gave way|stretched too far and snapped)\.$/);
      }
    }
    expect(said.size, 'fixture check: different falls').toBeGreaterThan(2);
  });

  it('AC-M23-30: a soft support that pulls out', () => {
    const failure = { memberId: null, anchorId: 'A1', material: null, mode: 'anchor_pullout', utilisation: 1.05, vehicleXRatio: 0.5 };
    const result = { outcome: 'lose', reason: 'vehicle_fell', failure } as unknown as SimResult;
    expect(failureLine(result, [{ id: 'truck', state: 'driving' }], (id) => id, { members: [], at, road: 0 })).toBe('A soft ground support carried too much and pulled out.');
  });
});
