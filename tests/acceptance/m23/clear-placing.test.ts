// How far you can reach, and the price before you place it (AC-M23-55, 56), in the game itself: the circle, the message, the label's words and its sums.
// Logic only. Contract: support/clear.ts. Where they're drawn is clear-placing.spec.ts.
import { describe, expect, it } from 'vitest';
import type { Vec2 } from '../../../src/core/geometry';
import { insideTower, type LevelSpec } from '../../../src/core/level';
import { snapToGrid } from '../../../src/core/snap';
import { MATERIALS, type MaterialId } from '../../../src/core/materials';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { hudModel } from '../../../src/ui/hud';
import { kept, RIVER } from '../m17/support/engineer';
import { CLEAR, fill, messageOf, money, reachOf, tooLong, type ClearGame } from './support/clear';
import { triangles } from './support/fix';
import { gameOn, openOn } from './support/game';

type Kind = 'mouse' | 'touch';
const levelOf = (id: string) => ALL_LEVELS.find((l) => l.id === id)! as LevelSpec;
const GROUND = 'soft-ground'; // level 4: four supports, 8 m apart, 2 m high
const open = (id: string, stored = `demo,discovery,${id}`) => openOn(id, { stored: { 'bridge-game.seen': stored } }).game as unknown as ClearGame;

/** A hand on the scene: a mouse or a finger. */
function hand(game: ClearGame, pointerType: Kind) {
  const b = game.builder;
  const at = (world: Vec2) => ({ world, pxToWorld: 0.02, pointerType, onTags: true });
  const h = {
    down: (p: Vec2) => b.pointerDown(at(p)),
    move: (p: Vec2) => b.pointerMove(at(p)),
    up: (p: Vec2) => b.pointerUp(at(p)),
    /** A mouse gets there first; a finger just lands. */
    press: (p: Vec2) => {
      if (pointerType === 'mouse') h.move(p);
      h.down(p);
      h.up(p);
    },
    drag: (p: Vec2, q: Vec2, lift = true) => {
      if (pointerType === 'mouse') h.move(p);
      h.down(p);
      for (const t of [0.3, 0.6, 1]) h.move({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
      if (lift) h.up(q);
    },
  };
  return h;
}
const start = (game: ClearGame, kind: Kind, material: MaterialId = 'wood') => {
  game.builder.setTool('build');
  game.builder.setMaterial(material);
  return hand(game, kind);
};
const O: Vec2 = { x: 0, y: 0 };
const FAR: Vec2 = { x: 3, y: 1 };
const NEAR: Vec2 = { x: 1, y: 1 };
const WOOD = tooLong(2);
/** Everything that moving the pointer mustn't change. */
const yours = (g: ClearGame) => structuredClone([g.editor.design, g.editor.cost(), g.editor.canUndo, g.editor.canRedo, g.editor.mirror, g.builder.tool, g.builder.material]);

describe('AC-M23-55: how far you can reach', () => {
  it('AC-M23-55: the circle shows while the end is too far away, round your start, as long as the material; inside it there’s none', () => {
    for (const [material, metres] of [['wood', 2], ['road', 2]] as const) {
      const game = open(GROUND);
      const mouse = start(game, 'mouse', material);
      mouse.move(FAR);
      expect(reachOf(game), 'no start yet').toBeNull();
      mouse.press(O);
      expect(reachOf(game), 'a start, and no end').toBeNull();
      mouse.move(NEAR);
      expect(reachOf(game), 'near enough').toBeNull();
      mouse.move(FAR);
      expect(reachOf(game)).toEqual({ at: O, radius: metres });
      expect(game.pieceLabel).toMatchObject({ lines: [WOOD.label], ok: false });
      expect(messageOf(game), 'no message before you press').toBeNull();
      mouse.move({ x: 2, y: 0 });
      expect(reachOf(game), 'exactly as long as it can be').toBeNull();
    }
  });

  for (const kind of ['mouse', 'touch'] as const)
    it(`AC-M23-55: ${kind === 'mouse' ? 'a click' : 'a tap'} there places nothing, says what to do, and keeps your start; both stay until the next press on the scene`, () => {
      const game = open(GROUND);
      const h = start(game, kind);
      h.press(O);
      const before = yours(game);
      h.press(FAR);
      expect(yours(game), 'nothing is placed').toEqual(before);
      const showing = (what: string) => {
        expect(reachOf(game), what).toEqual({ at: O, radius: 2 });
        expect(messageOf(game), what).toBe(WOOD.message);
        expect(game.builder.placing, `${what}: the start is kept`).toEqual({ from: O });
      };
      showing('at once');
      game.builder.message!.at -= 60_000;
      showing('a minute later');
      if (kind === 'mouse') {
        h.move(NEAR);
        showing('with the pointer back inside it');
        expect(game.pieceLabel!.ok, 'and the label says what that would cost').toBe(true);
        game.builder.pointerLeave();
        showing('with the pointer off the scene');
      }
      h.press(NEAR);
      expect(game.editor.design.members, 'the piece goes on from the same start').toHaveLength(1);
      expect([reachOf(game), messageOf(game)]).toEqual([null, null]);
    });

  for (const kind of ['mouse', 'touch'] as const)
    it(`AC-M23-55: a drag there (${kind}) leaves nothing half done; both stay, and you can drag again from the same joint`, () => {
      const game = open(GROUND);
      const h = start(game, kind);
      const before = yours(game);
      h.drag(O, FAR, false);
      expect(reachOf(game), 'while you drag').toEqual({ at: O, radius: 2 });
      expect(messageOf(game)).toBeNull();
      h.up(FAR);
      expect(yours(game)).toEqual(before);
      expect([game.builder.placing, game.builder.chain, game.builder.preview, game.pieceLabel], 'nothing half done').toEqual([null, null, null, null]);
      expect([reachOf(game), messageOf(game)]).toEqual([{ at: O, radius: 2 }, WOOD.message]);
      game.builder.message!.at -= 60_000;
      expect([reachOf(game), messageOf(game)], 'a minute later').toEqual([{ at: O, radius: 2 }, WOOD.message]);
      h.drag(O, NEAR);
      expect(game.editor.design.members, 'the second drag places it').toHaveLength(1);
      expect([reachOf(game), messageOf(game)]).toEqual([null, null]);
    });

  it('AC-M23-55: they go when you cancel or change tool, after a click and after a drag', () => {
    const ways: Record<string, (g: ClearGame) => void> = {
      Escape: (g) => g.builder.cancel(),
      Select: (g) => g.builder.setTool('select'),
      Erase: (g) => g.builder.setTool('erase'),
      'a second finger': (g) => g.builder.abort(),
      Test: (g) => g.startTest(),
    };
    for (const [name, go] of Object.entries(ways))
      for (const how of ['press', 'drag'] as const) {
        const game = open(GROUND);
        const h = start(game, 'touch');
        if (how === 'drag') h.drag(O, FAR);
        else [O, FAR].forEach((p) => h.press(p));
        expect(messageOf(game), 'fixture check').toBe(WOOD.message);
        go(game);
        expect([reachOf(game), messageOf(game)], `${name}, after a ${how}`).toEqual([null, null]);
      }
  });

  it('AC-M23-55: another material redraws the circle, and the message agrees with it', () => {
    const game = open('stronger-stuff');
    const mouse = start(game, 'mouse');
    const end = { x: 5, y: 0 };
    mouse.press(O);
    mouse.move(end);
    expect(reachOf(game)).toEqual({ at: O, radius: 2 });
    game.builder.setMaterial('steel');
    expect([reachOf(game), game.pieceLabel!.lines]).toEqual([{ at: O, radius: 4 }, [tooLong(4).label]]);
    mouse.press(end);
    expect(messageOf(game)).toBe(tooLong(4).message);
    game.builder.setMaterial('wood');
    expect([reachOf(game), messageOf(game)], 'after the press').toEqual([{ at: O, radius: 2 }, WOOD.message]);
    game.builder.cancel();
    mouse.drag(O, end);
    game.builder.setMaterial('steel');
    expect([reachOf(game), messageOf(game)], 'after a drag').toEqual([{ at: O, radius: 4 }, tooLong(4).message]);
  });

  it('AC-M23-55: the same circle whatever your bridge needs: only the start and the material count, never the bridge, the level’s answer or where you point', () => {
    for (const l of ALL_LEVELS as readonly LevelSpec[]) {
      const material = (['wood', 'masonry', 'steel'] as const).find((m) => l.materials.includes(m))!;
      const A1 = l.anchors.find((a) => a.id === 'A1')!;
      const at = { x: A1.x, y: A1.y };
      const circles = new Set<string>();
      const texts = new Set<string>();
      const { buildArea: area, reference } = l;
      const ends = [[1, 0.5], [1, 0], [1, 1], [0.7, 0.25]].map(([x, y]) => ({ x: area.minX + x * (area.maxX - area.minX), y: area.minY + y * (area.maxY - area.minY) }));
      // Its own answer built, another level's answer in its place, and nothing built.
      for (const [level, design] of [[l, null], [l, reference], [{ ...l, reference: levelOf('first-crossing').reference, hints: undefined, calibration: undefined, why: undefined }, null]] as [LevelSpec, unknown][]) {
        const { game } = gameOn() as unknown as { game: ClearGame };
        game.openCustom(level);
        if (design) game.editor.restore(structuredClone(design) as never);
        const mouse = start(game, 'mouse', material);
        // Revised 2026-12-29 (an end inside a tower gets the tower's refusal, not the reach message; the user agreed).
        const sampled = ends.filter((end) => !insideTower(level, snapToGrid(end, game.builder.gridSize)));
        expect(sampled.length, `${l.id}: fixture check: ends outside the towers`).toBeGreaterThan(0);
        for (const end of sampled) {
          mouse.press(at);
          mouse.press(end);
          circles.add(JSON.stringify(reachOf(game)));
          texts.add(messageOf(game)!);
          game.builder.cancel();
        }
      }
      expect([...circles], l.id).toEqual([JSON.stringify({ at, radius: MATERIALS[material].maxLength })]);
      expect([...texts], l.id).toEqual([tooLong(MATERIALS[material].maxLength).message]);
    }
  });

  it('AC-M23-55: other refusals keep their words, go by themselves, and show no circle', () => {
    const game = open(GROUND);
    const mouse = start(game, 'mouse');
    const refused = (words: string) => {
      expect([messageOf(game), reachOf(game)], words).toEqual([words, null]);
      game.builder.message!.at -= 60_000;
      expect(messageOf(game), `${words}: gone after a while`).toBeNull();
      game.builder.cancel();
    };
    mouse.press({ x: 0, y: 30 });
    refused('Outside the build area');
    mouse.press(O);
    mouse.press({ x: 0, y: 30 });
    refused('Outside the build area');
    mouse.press(O);
    mouse.press(NEAR);
    game.builder.cancel();
    mouse.press(O);
    mouse.press(NEAR);
    refused('These joints are already connected');
    // Moving a joint too far, and changing a piece to a material that's too short for it.
    game.builder.setTool('select');
    mouse.drag(NEAR, FAR);
    refused('Max length 2.0 m for Wood');
  });

  it('AC-M23-55: on level 1 with its guide open, the same', () => {
    const { game } = gameOn({ stored: { 'bridge-game.seen': 'demo' } }) as unknown as { game: ClearGame };
    game.openLevel(0);
    game.startTour();
    game.builder.layRoad();
    const h = start(game, 'touch');
    h.press(O);
    h.press(FAR);
    expect([game.tourShown, reachOf(game), messageOf(game)]).toEqual([true, { at: O, radius: 2 }, WOOD.message]);
  });
});

/** What the budget bar says. */
const bar = (g: ClearGame) => hudModel({ cost: g.editor.cost(), budget: g.level.budget, members: g.editor.design.members.length });
const dollars = (text: string) => Number(text.replace(/[^\d]/g, ''));
/** Point at a piece's end, note the label, then press: what the bar did must be what the label said. */
function placeAsSaid(game: ClearGame, from: Vec2, to: Vec2, what: string): number {
  const mouse = hand(game, 'mouse');
  mouse.press(from);
  mouse.move(to);
  const label = game.pieceLabel!;
  const [members, before] = [game.editor.design.members.length, bar(game)];
  expect(label, `${what}: it can go there`).toMatchObject({ ok: true, by: 'end' });
  const [, metres, name, price, both] = /^([\d.]+) m · (\w+) · (\$[\d,]+)( for both)?$/.exec(label.lines[0])!;
  mouse.press(to);
  if (game.builder.placing) game.builder.cancel();
  const after = bar(game);
  expect(dollars(after.cost) - dollars(before.cost), `${what}: ${label.lines[0]}`).toBe(dollars(price));
  expect(metres).toBe(Math.hypot(to.x - from.x, to.y - from.y).toFixed(2));
  expect(name).toBe(MATERIALS[game.builder.material].name);
  if (after.overBudget) expect([label.lines[1], label.over], what).toEqual([`${after.over.replace('Over by ', '') /* M23 revision (AC-M23-87) */} over budget`, true]);
  else expect([label.lines[1], label.over], what).toEqual([`Leaves ${after.left.replace(' left', '')}`, false]);
  expect(label.lines).toHaveLength(2);
  expect(game.editor.design.members.length, 'fixture check: it was placed').toBeGreaterThan(members);
  return both ? 2 : 1;
}

describe('AC-M23-56: the price before you place it', () => {
  it('AC-M23-56: two lines: the length, the material and the price, then what’s left', () => {
    const game = open(GROUND);
    const mouse = start(game, 'mouse');
    mouse.press(O);
    mouse.move({ x: 1, y: 1.5 });
    const { budget } = game.level;
    expect(game.pieceLabel).toMatchObject({ lines: [fill(CLEAR.price.one, { length: '1.80', material: 'Wood', cost: '$90' }), fill(CLEAR.price.leaves, { money: money(budget - 90) })], by: 'end', ok: true, over: false });
    game.builder.setMaterial('road');
    mouse.move({ x: 2, y: 0 });
    expect(game.pieceLabel!.lines[0], 'another material').toBe(fill(CLEAR.price.one, { length: '2.00', material: 'Road', cost: '$200' }));
  });

  for (const id of [GROUND, RIVER, 'stronger-stuff'])
    it(`AC-M23-56: ${id}: for every piece of a whole bridge, it’s exactly what the budget bar then changes by, to the dollar`, () => {
      const game = open(id);
      const design = id === 'stronger-stuff' ? triangles(levelOf(id), 1, 'wood') : kept(id);
      const spots = new Map([...game.level.anchors, ...(game.level.pierSlots ?? []), ...design.joints].map((p) => [p.id, { x: p.x, y: p.y }]));
      for (const p of design.piers ?? []) game.editor.buyPier(p);
      game.builder.setGrid(0.25);
      for (const m of design.members) {
        if (game.builder.tool !== 'build') game.builder.setTool('build');
        game.builder.setMaterial(m.material as MaterialId);
        placeAsSaid(game, spots.get(m.a)!, spots.get(m.b)!, m.id);
      }
      expect(game.editor.design.members.length, 'fixture check').toBeGreaterThanOrEqual(design.members.length);
    });

  it('AC-M23-56: with Mirror, "for both" counts each piece that’s really added once', () => {
    const game = open(GROUND); // its middle is at x = 4 or so
    const middle = game.editor.mirrorAxisX;
    start(game, 'mouse');
    game.builder.toggleMirror();
    expect(placeAsSaid(game, O, NEAR, 'a piece and its other half')).toBe(2);
    expect(game.editor.design.members).toHaveLength(2);
    expect(placeAsSaid(game, { x: middle, y: 0 }, { x: middle, y: 1 }, 'on the middle line')).toBe(1);
    expect(placeAsSaid(game, { x: middle - 0.5, y: 1 }, { x: middle + 0.5, y: 1 }, 'across the middle line')).toBe(1);
    game.builder.toggleMirror();
    expect(placeAsSaid(game, { x: 2 * middle, y: 0 }, { x: 2 * middle - 1, y: -1 }, 'one side only')).toBe(1);
    game.builder.toggleMirror();
    expect(placeAsSaid(game, O, { x: 1, y: -1 }, 'the other half is there already')).toBe(1);
    // Its ends on two other pieces' spans, which it splits.
    game.builder.setGrid(0.25);
    expect(placeAsSaid(game, { x: 0.5, y: 0.5 }, { x: 0.5, y: -0.5 }, 'from span to span')).toBe(2);
    expect(game.editor.design.members, 'four pieces split, two added').toHaveLength(6 + 4 + 2);
  });

  it('AC-M23-56: with Mirror on and off again, or another material, the label follows without moving the pointer', () => {
    const game = open('stronger-stuff');
    const mouse = start(game, 'mouse');
    mouse.press(O);
    mouse.move({ x: 1, y: 0.5 });
    const [one, both] = [game.pieceLabel!.lines, (game.builder.toggleMirror(), game.pieceLabel!.lines)];
    expect(both[0]).toMatch(/ for both$/);
    expect(dollars(both[0].split('·')[2])).toBe(Math.round(100 * Math.hypot(1, 0.5)));
    game.builder.toggleMirror();
    expect(game.pieceLabel!.lines).toEqual(one);
    game.builder.setMaterial('steel');
    expect(game.pieceLabel!.lines[0]).toBe(fill(CLEAR.price.one, { length: '1.12', material: 'Steel', cost: money(150 * Math.hypot(1, 0.5)) }));
  });

  it('AC-M23-56: past the budget it says by how much, in words, and you can still place it', () => {
    const { game } = gameOn() as unknown as { game: ClearGame };
    game.openCustom({ ...levelOf(GROUND), budget: 150 } as LevelSpec);
    start(game, 'mouse');
    game.builder.toggleMirror();
    expect(placeAsSaid(game, O, NEAR, 'within it')).toBe(2);
    const mouse = hand(game, 'mouse');
    mouse.press(NEAR);
    mouse.move({ x: 2, y: 0 });
    const cost = 4 * 50 * Math.SQRT2;
    expect(game.pieceLabel).toMatchObject({ lines: [fill(CLEAR.price.both, { length: '1.41', material: 'Wood', cost: '$142' }), fill(CLEAR.price.over, { money: money(cost - 150) })], ok: true, over: true });
    game.builder.cancel();
    placeAsSaid(game, NEAR, { x: 2, y: 0 }, 'past it');
  });

  it('AC-M23-56: with Mirror, if the other half can’t go there, it says so before you press', () => {
    // A build area that stops short on the right.
    const l = levelOf(GROUND);
    const { game } = gameOn() as unknown as { game: ClearGame };
    game.openCustom({ ...l, buildArea: { ...l.buildArea, maxX: 6 } } as LevelSpec);
    const mouse = start(game, 'mouse');
    mouse.press(O);
    mouse.move(NEAR);
    expect(game.pieceLabel!.ok, 'fixture check: on its own it can').toBe(true);
    game.builder.toggleMirror();
    const label = game.pieceLabel!;
    expect(label).toMatchObject({ ok: false, lines: ['Mirrored member: Outside the build area'] });
    mouse.press(NEAR);
    expect([messageOf(game), reachOf(game)], 'today’s words').toEqual([label.lines[0], null]);
    expect(game.editor.design.members).toHaveLength(0);
  });

  it('AC-M23-56: on level 1 with its guide open, where wood keeps the road whole, the price is still what the bar changes by', () => {
    const { game } = gameOn({ stored: { 'bridge-game.seen': 'demo' } }) as unknown as { game: ClearGame };
    game.openLevel(0);
    game.startTour();
    game.builder.layRoad();
    start(game, 'mouse');
    game.builder.toggleMirror();
    expect(placeAsSaid(game, O, NEAR, 'guide on')).toBe(2);
    expect(game.tourShown, 'fixture check').toBe(true);
  });

  it('AC-M23-56: without a budget there’s one line', () => {
    const { game } = gameOn() as unknown as { game: ClearGame };
    game.openSandbox();
    const mouse = start(game, 'mouse');
    mouse.press(O);
    mouse.move(NEAR);
    expect(game.pieceLabel).toMatchObject({ lines: [fill(CLEAR.price.one, { length: '1.41', material: 'Wood', cost: '$71' })], over: false });
  });
});

describe('AC-M23-56: by touch', () => {
  const START = ['Wood · $50 a metre', 'Up to 2.0 m'];

  it('AC-M23-56: the same label while you drag; after a tap, a label by your start until you place the end or cancel', () => {
    expect(CLEAR.price.start.map((t) => fill(t, { material: 'Wood', rate: 50, m: '2.0' })), 'fixture check').toEqual(START);
    const game = open(GROUND);
    const finger = start(game, 'touch');
    finger.drag(O, NEAR, false);
    const { budget } = game.level;
    expect(game.pieceLabel).toMatchObject({ lines: [fill(CLEAR.price.one, { length: '1.41', material: 'Wood', cost: '$71' }), fill(CLEAR.price.leaves, { money: money(budget - 50 * Math.SQRT2) })], by: 'end' });
    finger.up(NEAR);
    expect([game.editor.design.members.length, game.pieceLabel], 'placed').toEqual([1, null]);

    finger.press(NEAR);
    expect(game.pieceLabel).toMatchObject({ lines: START, by: 'start', ok: true, over: false });
    game.builder.setMaterial('road');
    expect(game.pieceLabel!.lines, 'another material').toEqual(['Road · $100 a metre', 'Up to 2.0 m']);
    game.builder.cancel();
    expect(game.pieceLabel, 'cancelled').toBeNull();
    game.builder.setMaterial('wood');
    finger.press(NEAR);
    finger.press({ x: 2, y: 0 });
    game.builder.cancel();
    expect([game.editor.design.members.length, game.pieceLabel], 'placed').toEqual([2, null]);
  });

  it('AC-M23-56: a long press that trembles a little gives the same label, held and lifted', () => {
    const game = open(GROUND);
    const finger = start(game, 'touch');
    finger.down(O);
    finger.move({ x: 0.04, y: 0.03 });
    expect(game.pieceLabel, 'held').toMatchObject({ lines: START, by: 'start', ok: true });
    finger.up({ x: 0.04, y: 0.03 });
    expect(game.builder.placing, 'fixture check: it counts as a tap').toEqual({ from: O });
    expect(game.pieceLabel, 'lifted').toMatchObject({ lines: START, by: 'start', ok: true });
  });

  it('AC-M23-56: a tap that’s too far keeps the start’s label, with the circle and the message', () => {
    const game = open(GROUND);
    const finger = start(game, 'touch');
    finger.press(O);
    finger.down(FAR);
    finger.move({ x: FAR.x + 0.03, y: FAR.y });
    finger.up({ x: FAR.x + 0.03, y: FAR.y });
    expect(game.pieceLabel).toMatchObject({ lines: START, by: 'start' });
    expect([reachOf(game), messageOf(game)]).toEqual([{ at: O, radius: 2 }, WOOD.message]);
  });

  it('AC-M23-56: a mouse gets no label by its start; the sandbox gets one by touch', () => {
    const game = open(GROUND);
    start(game, 'mouse').press(O);
    expect(game.pieceLabel?.by ?? 'none').not.toBe('start');
    game.openSandbox();
    start(game, 'touch').press(O);
    expect(game.pieceLabel).toMatchObject({ lines: START, by: 'start' });
  });
});

describe('AC-M23-56: looking changes nothing', () => {
  it('AC-M23-56: moving the pointer, with and without Mirror, on spans, past the reach and the budget, changes no design, cost, undo step or save', () => {
    for (const kind of ['mouse', 'touch'] as const) {
      const g = openOn(GROUND, { stored: { 'bridge-game.seen': `demo,discovery,${GROUND}` } });
      const game = g.game as unknown as ClearGame;
      const h = start(game, kind);
      h.drag(O, NEAR);
      h.drag(NEAR, { x: 2, y: 0 });
      const two = game.editor.design;
      game.builder.undo();
      // From the first piece's span, which placing would split, and from beside it.
      for (const [mirror, from] of [[false, { x: 0.5, y: 0.5 }], [false, { x: 1, y: 0 }], [true, { x: 0.5, y: 0.5 }], [true, { x: 1, y: 0 }]] as const) {
        if (mirror !== game.editor.mirror) game.builder.toggleMirror();
        h.down(from);
        const before = [yours(game), structuredClone([...g.data])];
        expect([game.editor.canUndo, game.editor.canRedo], 'fixture check').toEqual([true, true]);
        const labels = new Set<string>();
        const path = Array.from({ length: 61 }, (_, i) => ({ x: -1 + i / 6, y: Math.sin(i / 3) }));
        let onSpan = 0;
        for (const p of [...path, { x: 0.25, y: 0.27 }, { x: 0.52, y: 0.5 }, FAR]) {
          h.move(p);
          labels.add(game.pieceLabel!.lines[0]);
          if (game.builder.snapTarget?.kind === 'member' && game.pieceLabel!.ok) onSpan++;
        }
        if (from.x === 1) expect(onSpan, 'fixture check: over a piece that placing would split').toBeGreaterThan(0);
        expect(labels.size, 'fixture check: the label followed').toBeGreaterThan(5);
        expect([yours(game), [...g.data]], `${kind}${mirror ? ', Mirror' : ''}`).toEqual(before);
        game.builder.abort();
        expect([yours(game), [...g.data]], 'and nothing after a cancel').toEqual(before);
      }
      game.builder.redo();
      expect(game.editor.design, 'your own Redo still brings back your own piece').toEqual(two);
    }
  });
});
