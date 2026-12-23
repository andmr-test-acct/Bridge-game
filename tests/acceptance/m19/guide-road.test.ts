// Guide fixes acceptance, logic part 2 (AC-M19-18, revised 2026-12-23 after your play-test): while the guide is showing, wood
// can't cut the road. A start or end partway along a road piece goes to that piece's nearer joint. Without the guide,
// building works as before.
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import type { Vec2 } from '../../../src/core/geometry';
import { Game } from '../../../src/game';
import { LEVELS } from '../../../src/levels';
import { loadFixture } from '../../support/game';
import { byId } from '../../support/level-ids';

const level = byId(LEVELS, 'first-crossing');
const fixture = (name: string): Design => parseDesign(JSON.stringify(loadFixture(`m19/${name}.json`)), { anchorIds: level.anchors.map((a) => a.id) });

type Pointer = 'mouse' | 'touch';
const POINTERS: Pointer[] = ['mouse', 'touch'];
/** World metres per screen pixel, about the laptop's and the iPad's opening zoom. */
const PX = 0.015;

function open(road = true): Game {
  const game = new Game();
  game.openLevel(0);
  if (road) game.editor.layRoad();
  game.builder.setMaterial('wood');
  return game;
}
const at = (world: Vec2, pointerType: Pointer) => ({ world, pxToWorld: PX, pointerType });
function press(game: Game, x: number, y: number, pointer: Pointer): void {
  game.builder.pointerDown(at({ x, y }, pointer));
  game.builder.pointerUp(at({ x, y }, pointer));
}
function drag(game: Game, from: [number, number], to: [number, number], pointer: Pointer): void {
  game.builder.pointerDown(at({ x: from[0], y: from[1] }, pointer));
  game.builder.pointerMove(at({ x: to[0], y: to[1] }, pointer));
  game.builder.pointerUp(at({ x: to[0], y: to[1] }, pointer));
}
/** The pieces of one material as "x,y x,y", ends and pieces in order. */
function pieces(game: Game, material: 'road' | 'wood'): string[] {
  const pos = game.editor.positions();
  const end = (id: string) => `${pos.get(id)!.x},${pos.get(id)!.y}`;
  return game.editor.design.members.filter((m) => m.material === material).map((m) => [end(m.a), end(m.b)].sort().join(' ')).sort();
}
const WHOLE = ['0,0 2,0', '2,0 4,0', '4,0 6,0', '6,0 8,0'];
/** No joint sits partway along a road piece, cut or not. */
const onRoad = (game: Game) => game.editor.design.joints.filter((j) => j.y === 0 && ![0, 2, 4, 6, 8].includes(j.x));

describe.each(POINTERS)('AC-M19-18: wood leaves the road whole while the guide shows (%s)', (pointer) => {
  it('AC-M19-18: a start partway along the road goes to the nearer road joint', () => {
    const game = open();
    expect(game.tourShown, 'fixture check').toBe(true);
    press(game, 2.6, 0, pointer);
    expect(game.builder.placing?.from).toEqual({ x: 2, y: 0 });
    press(game, 3, 1.5, pointer);
    expect(pieces(game, 'wood')).toEqual(['2,0 3,1.5']);
    expect(pieces(game, 'road')).toEqual(WHOLE);
  });

  it('AC-M19-18: an end partway along the road goes to the nearer road joint', () => {
    const game = open();
    press(game, 1, 1.5, pointer);
    press(game, 0.6, 0, pointer);
    expect(pieces(game, 'wood')).toEqual(['0,0 1,1.5']);
    expect(pieces(game, 'road')).toEqual(WHOLE);
  });

  it('AC-M19-18: by drag, both ways round', () => {
    const game = open();
    drag(game, [2.6, 0], [3, 1.5], pointer);
    drag(game, [5, 1.5], [5.4, 0], pointer);
    expect(pieces(game, 'wood')).toEqual(['2,0 3,1.5', '5,1.5 6,0']);
    expect(pieces(game, 'road')).toEqual(WHOLE);
  });

  it('AC-M19-18: a near miss that the grid would round onto the road goes to a road joint too', () => {
    const game = open();
    const y = pointer === 'mouse' ? 0.22 : 0.24;
    press(game, 2.5, y, pointer);
    expect(game.builder.placing?.from).toEqual({ x: 2, y: 0 });
    expect(onRoad(game)).toEqual([]);
  });

  it('AC-M19-18: the preview shows the road joint before you press', () => {
    const game = open();
    game.builder.pointerMove(at({ x: 5.4, y: 0 }, pointer));
    expect(game.builder.hover).toEqual({ x: 6, y: 0 });
    expect(game.builder.info().snapTarget?.kind).toBe('joint');
  });

  it('AC-M19-18: after Skip, wood cuts the road as before; Show me the guide keeps it whole again', () => {
    const game = open();
    game.askTour(false);
    press(game, 3, 1.5, pointer);
    press(game, 2.5, 0, pointer);
    expect(pieces(game, 'road')).toEqual(['0,0 2,0', '2,0 2.5,0', '2.5,0 4,0', '4,0 6,0', '6,0 8,0']);
    game.editor.undo();
    game.builder.setTool('select');
    game.builder.setTool('build');
    game.askTour(true);
    press(game, 3, 1.5, pointer);
    press(game, 2.5, 0, pointer);
    expect(pieces(game, 'road')).toEqual(WHOLE);
  });

  it('AC-M19-18: after the first win, wood cuts the road as before', () => {
    const game = open(false);
    game.editor.loadDesign(JSON.stringify(fixture('joined-1.5m')));
    game.startTest();
    for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
    game.finishTest();
    expect(game.result!.passed, 'fixture check').toBe(true);
    game.leaveResult('back');
    game.editor.loadDesign(JSON.stringify(fixture('road-only')));
    game.builder.setMaterial('wood');
    press(game, 2.6, 0, pointer);
    expect(game.builder.placing?.from).not.toEqual({ x: 2, y: 0 });
  });
});

describe('AC-M19-18: the road stays whole, other cases', () => {
  it('AC-M19-18: with the mirror on, the reflected piece doesn’t cut the road either', () => {
    const game = open(false);
    for (const [a, b] of [[0, 1.5], [1.5, 3.5], [3.5, 5], [5, 6.5], [6.5, 8]]) game.editor.addMember({ x: a, y: 0 }, { x: b, y: 0 }, 'road');
    const road = pieces(game, 'road');
    game.builder.toggleMirror();
    press(game, 3, 1.5, 'mouse');
    press(game, 3.5, 0, 'mouse');
    expect(pieces(game, 'road')).toEqual(road);
    expect(pieces(game, 'wood')).toEqual(['3,1.5 3.5,0', '5,0 5,1.5']);
  });

  it('AC-M19-18: wood still cuts wood', () => {
    const game = open();
    press(game, 0, 0, 'mouse');
    press(game, 1, 1.5, 'mouse');
    game.builder.setTool('build');
    press(game, 0.5, 0.75, 'mouse');
    press(game, 2, 0.75, 'mouse');
    expect(pieces(game, 'wood')).toContain('0,0 0.5,0.75');
    expect(pieces(game, 'road')).toEqual(WHOLE);
  });
});
