// Integration: Destroy it's monster (S5) drawn by drawDesign into a recording context. Its pose, colours and behaviour in the game
// are AC-S5-09 and 10's tests; these cover what's drawn, and in which order.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '../../src/game';
import { Camera } from '../../src/render/camera';
import { drawDesign } from '../../src/render/design-renderer';
import { MONSTER_COLOURS, monsterFace, monsterPose, RING } from '../../src/render/monster';
import { STRESS_COLOURS } from '../../src/render/stress-colours';
import { recordingContext } from '../support/fake-canvas';

const { rumble, rift } = MONSTER_COLOURS;

beforeEach(() => {
  vi.stubGlobal('Path2D', class { constructor(readonly d?: string) {} });
});
afterEach(() => vi.unstubAllGlobals());

function open() {
  const game = new Game();
  game.navigate('sandbox');
  game.navigate('destroy', { kind: 'sandbox-copy' });
  return game;
}

/** Every colour set while drawing, in order. */
function draw(game: Game) {
  const camera = new Camera({ center: { x: 6, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
  const { ctx, calls } = recordingContext();
  drawDesign(ctx, camera, game);
  return { calls, colours: calls.filter((c) => c.op === 'set:fillStyle' || c.op === 'set:strokeStyle').map((c) => String(c.args[0])) };
}

/** Calls the monster and draws the frame `frames` later. */
function visit(strength: 'strong' | 'severe' | 'extreme', frames: number, aim?: number) {
  const game = open();
  const room = game.destroy!;
  room.run.choose('monster');
  if (aim !== undefined) room.run.aim(aim);
  room.shake(strength);
  room.step(frames);
  return { game, ...draw(game) };
}

type Point = [number, number];
/** Whether a screen point is inside every clip in force when the body's colour is first set. */
function bodyShows(calls: ReturnType<typeof draw>['calls'], body: string) {
  let path: Point[][] = [];
  let clips: Point[][][] = [];
  const saved: Point[][][][] = [];
  for (const { op, args } of calls) {
    const [x, y, w, h] = args as number[];
    if (op === 'set:fillStyle' && args[0] === body) break;
    if (op === 'save') saved.push([...clips]);
    else if (op === 'restore') clips = saved.pop()!;
    else if (op === 'beginPath') path = [];
    else if (op === 'moveTo') path.push([[x, y]]);
    else if (op === 'lineTo') path[path.length - 1].push([x, y]);
    else if (op === 'rect') path.push([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
    else if (op === 'clip') clips.push(path);
  }
  // Even-odd: for these clips, which don't cross themselves, it gives the same answer as the canvas.
  return (px: number, py: number) =>
    clips.every((shapes) => {
      let inside = false;
      for (const shape of shapes) {
        shape.forEach(([ax, ay], i) => {
          const [bx, by] = shape[(i + 1) % shape.length];
          if (ay > py !== by > py && px < ax + ((py - ay) / (by - ay)) * (bx - ax)) inside = !inside;
        });
      }
      return inside;
    });
}

describe('the monster in the scene', () => {
  it('draws Rumble’s body behind the road and its striking arm over it, mirrored at either end', () => {
    for (const aim of [3, 9]) {
      const { colours } = visit('severe', 70, aim);
      // The bridge in a run is drawn in the stress colours.
      const stress: string[] = Object.values(STRESS_COLOURS);
      const bridge = colours.map((c, i) => (stress.includes(c) ? i : -1)).filter((i) => i >= 0);
      const first = colours.indexOf(rumble.body);
      expect(first, 'the body is there').toBeGreaterThanOrEqual(0);
      expect(bridge[0], 'the body goes behind the bridge').toBeGreaterThan(first);
      expect(colours.lastIndexOf(rumble.light), 'the knuckles go over it').toBeGreaterThan(bridge[bridge.length - 1]);
      expect(colours).not.toContain(rift.plate);
    }
  });

  it('shows the body below the road only in the gap', () => {
    const { calls } = visit('severe', 70, 6);
    // The road runs from x = 200 to 800 on this camera: the clip goes down (to y = 1e5) only between them.
    expect(calls.filter((c) => c.op === 'lineTo' && c.args[1] === 1e5).map((c) => c.args[0])).toEqual([800, 200]);
  });

  it('stops the body at a bank’s sloping wall (B-036)', () => {
    const { game } = visit('extreme', 70, 0);
    // The starter's walls slope into the gap from 3 m down: at 5 m down they are 0.6 m in. A rock above the road is added,
    // as High rocks has (the body still shows in front of it).
    game.level = { ...game.level, terrain: { banks: [...game.level.terrain.banks, { polygon: [{ x: -2, y: 5 }, { x: 0, y: 5 }, { x: 0, y: 0 }, { x: -2, y: 0 }] }] } };
    const shows = bodyShows(draw(game).calls, rift.body);
    const at = (x: number, y: number) => shows(200 + 50 * x, 300 - 50 * y);
    expect([at(0.3, -5), at(11.7, -5)], 'behind the sloping walls').toEqual([false, false]);
    expect([at(0.3, -2), at(2, -5), at(10, -5)], 'in the gap').toEqual([true, true, true]);
    expect(at(-1, 3), 'in front of the rock above the road').toBe(true);
  });

  it('draws Rift at Extreme, with its plates, eye and raised elbow', () => {
    const { colours, calls } = visit('extreme', 70);
    for (const colour of [rift.body, rift.plate, rift.eye, rift.throat]) expect(colours).toContain(colour);
    expect(colours).not.toContain(rumble.light);
    expect(calls.filter((c) => c.op === 'scale').length, 'body and arm').toBeGreaterThanOrEqual(2);
  });

  it('draws nothing of the monster without a visit, or for an earthquake', () => {
    const game = open();
    const still = draw(game);
    game.destroy!.shake('severe');
    game.destroy!.step(70);
    for (const { colours } of [still, draw(game)]) {
      for (const colour of [rumble.body, rift.body, RING.edge.toUpperCase()]) expect(colours).not.toContain(colour);
    }
  });

  it('marks the spot with the ring only when it shows', () => {
    const game = open();
    const room = game.destroy!;
    room.run.choose('monster');
    const arcs = () => draw(game).calls.filter((c) => c.op === 'arc' && c.args[2] === 18).length;
    expect(arcs(), 'a surprise').toBe(0);
    room.run.aim(4);
    expect(arcs()).toBe(1);
    expect(draw(game).colours).toContain(RING.colour);
    room.run.choose('quake');
    expect(arcs()).toBe(0);
  });
});

describe('the pose and the face', () => {
  const road = { start: { x: 0 }, end: { x: 12 } };

  it('lifts and drops the fist round each thump, and faces the spot from over the gap', () => {
    expect([1.4, 1.525, 1.75, 2.125, 2.4].map((t) => +monsterPose(t, 3, road, false).lift.toFixed(2))).toEqual([1, 0.5, 0, 0.5, 1]);
    expect([monsterPose(0, 3, road, false), monsterPose(0, 9, road, true)]).toMatchObject([{ up: 0, facing: 'left' }, { up: 1, facing: 'right' }]);
  });

  it('draws each face on its own canvas, hidden from screen readers', () => {
    const made: ReturnType<typeof recordingContext>[] = [];
    vi.stubGlobal('document', {
      createElement: () => {
        const drawing = recordingContext();
        made.push(drawing);
        const attrs: Record<string, string> = {};
        return { style: {}, attrs, width: 0, height: 0, setAttribute: (k: string, v: string) => (attrs[k] = v), getContext: () => drawing.ctx };
      },
    });
    const faces = (['rumble', 'rift'] as const).map((look) => monsterFace(look, 40) as unknown as { width: number; attrs: Record<string, string> });
    for (const face of faces) expect(face).toMatchObject({ width: 80, attrs: { 'aria-hidden': 'true' } });
    const fills = made.map(({ calls }) => calls.filter((c) => c.op === 'set:fillStyle').map((c) => c.args[0]));
    expect(fills[0]).toContain(rumble.light);
    expect(fills[1]).toContain(rift.eye);
    expect(fills[1]).not.toContain(rumble.light);
  });
});
