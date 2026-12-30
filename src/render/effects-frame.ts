// Which effects the frame being drawn shows (M14b, AC-M14-16): the run's or the replay's effects in Test mode and the replay, the ring
// pop in Build, nothing in Force Analysis, the compare view or the result scene. The run is read from the Test session's frames, so
// the replay shows the same effects as the run, frame for frame. DOM-free.
import { unscored, type Game } from '../game';
import type { TestSession } from '../ui/test-session';
import type { Camera } from './camera';
import { effectsAt, snapEffects, type Effect, type EffectRun, type EffectView, type SnapPlacement } from './effects';
import { newCrossingScan, scanCrossings, type CrossingScan, type Scenery } from './scenery';

/** What the frame needs besides the game: the scenery just worked out, the free rectangle and the clock. */
export interface FxContext {
  scenery: Scenery;
  freeRect: { x: number; y: number; width: number; height: number };
  reducedMotion: boolean;
  /** The scenery clock, seconds. */
  clock: number;
  snaps: readonly SnapPlacement[];
}

interface Live {
  run: EffectRun;
  crossKey: string;
  scan: CrossingScan;
}
const runs = new WeakMap<TestSession, Live>();

function liveRun(game: Game, t: TestSession, camera: Camera, fx: FxContext): EffectRun {
  let live = runs.get(t);
  if (!live) {
    const design = t.design;
    live = {
      crossKey: '',
      scan: newCrossingScan(),
      run: {
        frames: t.frames,
        members: t.sim.members.map((id) => {
          const m = design.members.find((q) => q.id === id);
          return { id, a: m?.a ?? '', b: m?.b ?? '', material: m?.material ?? 'road' };
        }),
        nodes: [...t.sim.nodes],
        supports: [],
        crossings: [],
        win: null,
        flag: null,
        mood: { foam: null, bed: '#000000' },
      },
    };
    runs.set(t, live);
  }
  const { run } = live;
  const floor = fx.scenery.floor;
  const fill = new Map<string, string>();
  for (const b of fx.scenery.banks) for (const id of b.soilAnchors) fill.set(id, b.fill);
  run.supports = t.sim.supportIds.map((id) => ({ id, soil: fill.has(id), fill: fill.get(id) ?? '' }));
  run.mood = { foam: floor.water?.foam ?? null, bed: floor.bed };
  const bottomY = camera.screenToWorld({ x: 0, y: fx.freeRect.y + fx.freeRect.height }).y;
  // Only the new frames are searched, unless the line or the view's bottom edge has moved.
  const key = `${bottomY}|${floor.lineY}|${floor.crossing}`;
  if (key !== live.crossKey) {
    live.crossKey = key;
    live.scan = newCrossingScan();
  }
  run.crossings = scanCrossings(live.scan, t.frames, run.nodes, floor, bottomY);
  const win = t.replaySource.resultFrame;
  const level = game.level;
  const passed = game.result ? game.result.passed : t.sim.outcome?.outcome === 'win' && (unscored(game.place) || game.editor.cost() <= level.budget);
  run.win = win !== null && t.sim.outcome?.outcome === 'win' ? { frame: win, passed: !!passed } : null;
  run.flag = level.goal && level.road ? { x: level.goal.x, y: level.road.end.y } : null;
  return run;
}

/**
 * The effects on the frame being drawn, in priority order (a break first); empty where effects are off. `still` is the player's own
 * camera, when the ground moves under `camera` (S3): the view's bottom edge doesn't move with it.
 */
export function frameEffects(game: Game, camera: Camera, fx: FxContext | undefined, still = camera): Effect[] {
  if (!fx || game.screen !== 'build' || game.analysis.open || game.compareOpen) return [];
  const view: EffectView = { camera, freeRect: fx.freeRect, clipY: fx.scenery.floor.clipY, reducedMotion: fx.reducedMotion };
  const t = game.test;
  if (!t) return snapEffects(fx.snaps, fx.clock, view);
  if (game.replay) return effectsAt(liveRun(game, t, still, fx), game.replay.player.frame, view);
  if (game.result) return []; // the result scene shows no effects (AC-M13-13)
  return effectsAt(liveRun(game, t, camera, fx), t.sim.frameIndex, view);
}
