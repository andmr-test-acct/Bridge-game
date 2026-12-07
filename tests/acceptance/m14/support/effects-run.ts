// Helpers for M14b's logic tests: play a design out and assemble the `EffectRun` and `EffectView` that effectsAt works from
// (shapes in tests/support/hook-m14b.ts), and build made-up runs for the rules a bundled level doesn't reach. Node only.
// It only gathers what the sim, M14c's sceneryOf / floorOf / lineCrossings and the level already say; it holds no effect rule.
import { Game } from '../../../../src/game';
import type { LevelSpec } from '../../../../src/core/level';
import { Camera } from '../../../../src/render/camera';
import { MOODS, moodOf } from '../../../../src/render/moods';
import { floorOf, lineCrossings, sceneryOf } from '../../../../src/render/scenery';
import type { ReplayFrame } from '../../../../src/replay/frame';
import type { Vec2 } from '../../../support/hook';
import type { EffectRun, EffectView } from '../../../support/hook-m14b';
import type { Crossing } from '../../../support/hook-m14c';

export interface Played {
  level: LevelSpec;
  game: Game;
  frames: ReplayFrame[];
  won: boolean;
  resultFrame: number;
  lastFrame: number;
  passed: boolean;
  cost: number;
}

/** Plays a design out (to the end of the play-on, whatever its length) and reads every frame of its replay. */
export function playOut(level: LevelSpec, design: unknown): Played {
  const game = new Game(level);
  game.editor.loadDesign(JSON.stringify(design));
  const cost = game.editor.cost();
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(1 / 60);
  if (!game.test!.ended) throw new Error(`${level.id}: the run did not end`);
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
  return { level, game, frames, won, resultFrame: player.source.resultFrame!, lastFrame: player.lastFrame, passed: won && game.result!.passed, cost };
}

/** A view of a level: up to 30 px per metre (less on a long road, so the road and the flag fit), centred on the middle of the road, one 1280 x 800 viewport with a 60 px bar on top. */
export function viewFor(level: LevelSpec, opts: { reducedMotion?: boolean; zoom?: number } = {}): EffectView & { bottomY: number } {
  const road = level.road!;
  const camera = new Camera({ center: { x: (road.start.x + road.end.x) / 2, y: road.start.y - 3 }, zoom: opts.zoom ?? Math.min(30, 1100 / (road.end.x - road.start.x + 16)), viewport: { width: 1280, height: 800 } });
  const freeRect = { x: 0, y: 60, width: 1280, height: 700 };
  const scenery = sceneryOf(level, camera, { look: 'replay', clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false });
  return { camera, freeRect, clipY: scenery.floor.clipY, reducedMotion: opts.reducedMotion ?? false, bottomY: camera.screenToWorld({ x: 0, y: freeRect.y + freeRect.height }).y };
}

/** The run's data for effectsAt, with the crossings worked out for `view`'s bottom edge. */
export function effectRunOf(p: Played, view: { bottomY: number }): EffectRun {
  const level = p.level;
  const sim = p.game.replay!.player.sim;
  const nodes = [...sim.nodes];
  const design = p.game.editor.design;
  const mood = MOODS[moodOf(level).id];
  const floor = floorOf(level, mood);
  const scenery = sceneryOf(level, viewFor(level).camera, { look: 'replay', clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false });
  const fillOf = new Map<string, string>();
  for (const b of scenery.banks) for (const id of b.soilAnchors) fillOf.set(id, b.fill);
  return {
    frames: p.frames,
    members: [...sim.members].map((id) => {
      const m = design.members.find((q) => q.id === id);
      if (!m) throw new Error(`no design member ${id}`);
      return { id, a: m.a, b: m.b, material: m.material };
    }),
    nodes,
    supports: [...sim.supportIds].map((id) => ({ id, soil: fillOf.has(id), fill: fillOf.get(id) ?? '' })),
    crossings: lineCrossings(p.frames, nodes, floor, view.bottomY),
    win: p.won ? { frame: p.resultFrame, passed: p.passed } : null,
    flag: { x: level.goal!.x, y: level.road!.end.y },
    mood: { foam: floor.water?.foam ?? null, bed: floor.bed },
  };
}

// ---- made-up runs ----

export interface SynthOptions {
  frameCount: number;
  /** Joint and anchor places (metres); they don't move. */
  nodes: Record<string, Vec2>;
  members?: { id: string; a: string; b: string; material?: 'road' | 'wood' | 'steel' | 'cable'; brokenAt?: number }[];
  supports?: { id: string; soil: boolean; fill?: string; releasedAt?: number }[];
  crossings?: Crossing[];
  win?: { frame: number; passed: boolean };
  flag?: Vec2;
  mood?: { foam: string | null; bed: string };
}

/** A run whose frames hold still except for the breaks and pull-outs the options say: frame k shows them from `brokenAt`. */
export function synthRun(o: SynthOptions): EffectRun {
  const ids = Object.keys(o.nodes);
  const members = o.members ?? [];
  const supports = o.supports ?? [];
  const frames: ReplayFrame[] = [];
  for (let k = 0; k < o.frameCount; k++) {
    frames.push({
      index: k,
      time: k / 60,
      joints: new Float64Array(ids.flatMap((id) => [o.nodes[id].x, o.nodes[id].y])),
      utilisation: new Float64Array(members.length),
      broken: new Uint8Array(members.map((m) => (m.brokenAt !== undefined && k >= m.brokenAt ? 1 : 0))),
      released: new Uint8Array(supports.map((s) => (s.releasedAt !== undefined && k >= s.releasedAt ? 1 : 0))),
      vehicles: [],
    });
  }
  return {
    frames,
    members: members.map((m) => ({ id: m.id, a: m.a, b: m.b, material: m.material ?? 'steel' })),
    nodes: ids,
    supports: supports.map((s) => ({ id: s.id, soil: s.soil, fill: s.fill ?? '' })),
    crossings: o.crossings ?? [],
    win: o.win ?? null,
    flag: o.flag ?? null,
    mood: o.mood ?? { foam: '#ffffff', bed: '#c8b88a' },
  };
}

export const splashAt = (frame: number, joint: string, at: Vec2, edge: 'line' | 'frame' = 'line', kind: 'splash' | 'dust' = 'splash'): Crossing => ({
  frame,
  what: { joint },
  at,
  edge,
  kind,
});
