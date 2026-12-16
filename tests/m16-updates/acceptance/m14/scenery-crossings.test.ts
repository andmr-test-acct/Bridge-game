// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes. The wrong attempts are today's recipes (tests/fixtures/m16/before-wrong/).
// M14c acceptance, the crossings (AC-M14-20): lineCrossings on made-up frames, then on every level's wrong attempt (with its
// play-on) and every reference. Logic only; docs/acceptance/M14-visual-polish.md, "M14c: moods and scenery".
//
// Contract (tests/support/hook-m14c.ts has the full list):
//   src/render/scenery.ts  lineCrossings(frames: ReplayFrame[], nodes: string[], floor, viewBottomY): Crossing[], floorOf(level, mood).
//   Crossing = { frame, what: { joint } | { vehicle }, at, edge: 'line' | 'frame', kind: 'splash' | 'dust' }.
// The view's bottom edge is a world y: the tests use two views, "line only" (far below every line) and "4 m below the road".
// Both are probed (scratch run, 2026-12-07): on every wrong attempt the first frame below -4 m comes after the result frame and
// before the run ends. How long the play-on is (3 s today, 2 s after a loss once M13d is built) doesn't matter here: the run's end is read
// from the replay.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../../src/core/level';
import { Game } from '../../../../src/game';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { MOODS, moodOf } from '../../../../src/render/moods';
import { floorOf, lineCrossings } from '../../../../src/render/scenery';
import type { ReplayFrame } from '../../../../src/replay/frame';
import { wrongDesign } from '../../../support/wrong-attempts';
import { wrongAttemptBefore as wrongAttempt } from '../../../support/m16-frozen';

const FLOOR = { y: -6, lineY: -5.5, depth: 0.5, kind: 'stream' as const, crossing: 'splash' as const, lowered: false };

/** Frames of two joints and one two-wheeled vehicle, falling. */
function falling(): { frames: ReplayFrame[]; nodes: string[] } {
  const j1 = [0, -1, -4.2, -5.6, -7, -8];
  const j2 = [0, 0, 0, -2, -4.5, -5.6];
  const car = [0, 0, -1, -4.5, -6, -7];
  const frames = j1.map((y1, k) => ({
    index: k,
    time: k / 60,
    joints: new Float64Array([1, y1, 3, j2[k]]),
    utilisation: new Float64Array(0),
    broken: new Uint8Array(0),
    released: new Uint8Array(0),
    vehicles: [{ wheels: [{ x: 5, y: car[k] }, { x: 6, y: car[k] + 0.4 }], state: 'falling' as const }],
  })) as ReplayFrame[];
  return { frames, nodes: ['J1', 'J2'] };
}

describe('AC-M14-20: lineCrossings', () => {
  it('AC-M14-20: a view bottom above the line makes the frame the edge: each joint and vehicle appears once, in frame order, at the first frame below the view', () => {
    const { frames, nodes } = falling();
    const list = lineCrossings(frames, nodes, FLOOR, -4);
    expect(list.map((c) => [c.frame, c.what, c.edge, c.kind])).toEqual([
      [2, { joint: 'J1' }, 'frame', 'splash'],
      [3, { vehicle: 0 }, 'frame', 'splash'],
      [4, { joint: 'J2' }, 'frame', 'splash'],
    ]);
    // `at` is where it was on that frame: J1 at (1, -4.2).
    expect(Math.hypot(list[0].at.x - 1, list[0].at.y + 4.2), 'J1 crossed near (1, -4.2)').toBeLessThanOrEqual(0.5);
  });

  it('AC-M14-20: a view bottom below the line makes the line the edge', () => {
    const { frames, nodes } = falling();
    const list = lineCrossings(frames, nodes, FLOOR, -9);
    expect(list.map((c) => [c.frame, c.what, c.edge])).toEqual([
      [3, { joint: 'J1' }, 'line'],
      [4, { vehicle: 0 }, 'line'],
      [5, { joint: 'J2' }, 'line'],
    ]);
  });

  it('AC-M14-20: a dry floor (dust) reports kind dust; the same frames and view always give the same list; nothing falling gives an empty list', () => {
    const { frames, nodes } = falling();
    const dry = { ...FLOOR, y: -14, lineY: -14, depth: 0, crossing: 'dust' as const, kind: 'canyon' as const };
    const list = lineCrossings(frames, nodes, dry, -4);
    expect(list.length).toBe(3);
    expect(list.every((c) => c.kind === 'dust' && c.edge === 'frame')).toBe(true);
    expect(lineCrossings(frames, nodes, FLOOR, -4)).toEqual(lineCrossings(frames, nodes, FLOOR, -4));
    expect(lineCrossings(frames.slice(0, 2), nodes, FLOOR, -4), 'before anything falls past the view').toEqual([]);
  });
});

// ---- the bundled levels ----

interface Run {
  level: LevelSpec;
  frames: ReplayFrame[];
  nodes: string[];
  resultFrame: number;
  lastFrame: number;
  won: boolean;
}

/** Plays a design out (to the end of the play-on) and reads every frame of its replay. */
function play(level: LevelSpec, design: unknown): Run {
  const game = new Game(level);
  game.editor.loadDesign(JSON.stringify(design));
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(1 / 60);
  expect(game.test!.ended, `${level.id}: the run reached its end`).toBe(true);
  const won = game.test!.sim.outcome?.outcome === 'win';
  game.finishTest();
  game.openReplay();
  const player = game.replay!.player;
  const frames: ReplayFrame[] = [];
  player.seek(0);
  for (let k = 0; k <= player.lastFrame; k++) {
    if (k > 0) player.seek(k);
    frames.push(player.current());
  }
  return { level, frames, nodes: [...player.sim.nodes], resultFrame: player.source.resultFrame!, lastFrame: player.lastFrame, won };
}

const lowestY = (f: ReplayFrame) => Math.min(...[...f.joints].filter((_, i) => i % 2 === 1), ...f.vehicles.flatMap((v) => v.wheels.map((w) => w.y)));
const VIEWS: [string, (roadY: number) => number][] = [
  ['line only', () => -1000],
  ['4 m below the road', (roadY) => roadY - 4],
];

describe('AC-M14-20: crossings on the bundled levels', () => {
  it('AC-M14-20: on every wrong attempt the list is not empty, and its first crossing comes after the result frame and before the run ends (so the result scene has nothing below the line)', () => {
    for (const level of LEVELS) {
      const run = play(level, wrongDesign(level, wrongAttempt(level.id)));
      expect(run.won, `fixture check: ${level.id}'s wrong attempt loses`).toBe(false);
      const floor = floorOf(level, MOODS[moodOf(level).id]);
      // Fixture check, straight from the frames: the wreckage really does fall below the line, and not before the result.
      expect(Math.min(...run.frames.map(lowestY)), `${level.id}: something falls below the line`).toBeLessThan(floor.lineY);
      expect(lowestY(run.frames[run.resultFrame - 1]), `${level.id}: nothing below the line on the result scene (frame b - 1)`).toBeGreaterThan(floor.lineY);
      for (const [name, bottom] of VIEWS) {
        const list = lineCrossings(run.frames, run.nodes, floor, bottom(level.road!.start.y));
        const where = `${level.id}, view ${name}`;
        expect(list.length, `${where}: crossings`).toBeGreaterThan(0);
        expect(list[0].frame, `${where}: after the result frame (${run.resultFrame})`).toBeGreaterThan(run.resultFrame);
        expect(list[0].frame, `${where}: before the run ends (${run.lastFrame})`).toBeLessThanOrEqual(run.lastFrame);
        expect(list.map((c) => c.frame), `${where}: in frame order`).toEqual([...list.map((c) => c.frame)].sort((a, b) => a - b));
        const keys = list.map((c) => JSON.stringify(c.what));
        expect(new Set(keys).size, `${where}: each joint and vehicle at most once`).toBe(keys.length);
        expect(list.every((c) => c.kind === floor.crossing), `${where}: kind is the mood's crossing`).toBe(true);
        if (name === 'line only') expect(list.every((c) => c.edge === 'line'), `${where}: all on the line`).toBe(true);
        else expect(list.every((c) => c.edge === 'frame'), `${where}: the frame's edge is above every line here`).toBe(true);
        expect(lineCrossings(run.frames, run.nodes, floor, bottom(level.road!.start.y)), `${where}: deterministic`).toEqual(list);
      }
    }
  }, 30_000);

  it('AC-M14-20: on every reference (a win) the list is empty', () => {
    for (const level of LEVELS) {
      const run = play(level, level.reference);
      expect(run.won, `fixture check: ${level.id}'s reference wins`).toBe(true);
      const floor = floorOf(level, MOODS[moodOf(level).id]);
      expect(Math.min(...run.frames.map(lowestY)), `fixture check: ${level.id}'s run stays above 4 m below the road`).toBeGreaterThan(level.road!.start.y - 4);
      for (const [name, bottom] of VIEWS) expect(lineCrossings(run.frames, run.nodes, floor, bottom(level.road!.start.y)), `${level.id}, view ${name}`).toEqual([]);
    }
  }, 30_000);
});
