// Replay fix acceptance (review R1): the replay shows exactly what it showed before (AC-M19-26).
//
// A guard: this passes today, and has to keep passing once the replay draws from the kept frames. The other side of each comparison
// is a second, separate run of the same test, stepped one frame at a time and drawn as a live test, so the kept frames are never
// compared with themselves. "Physics fingerprints unchanged" is AC-M14-28's and the determinism tests' job; they must pass as they are.
//
// Contract: drawnStructure(game, camera), drawnVehicles(game, camera, look) and frameEffects(game, camera, fx) read the replay's frame
// when game.replay is open, and the live run's otherwise (all exist already).
import { describe, expect, it } from 'vitest';
import type { Game } from '../../../src/game';
import { Camera } from '../../../src/render/camera';
import { frameEffects, type FxContext } from '../../../src/render/effects-frame';
import { sceneryOf } from '../../../src/render/scenery';
import { drawnStructure } from '../../../src/render/structure';
import { drawnVehicles } from '../../../src/render/vehicle-looks';
import { difference, runs, settleScene, started, stopped, type Run } from './support/replay-fix';

const VIEW = { width: 1280, height: 800 };
const cameraFor = (run: Run) => {
  const xs = run.level.anchors.map((a) => a.x);
  return new Camera({ center: { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: -2 }, zoom: 40, viewport: VIEW });
};

/** What one frame draws of the bridge and the vehicles, less the outlines of the moment of failure (checked on their own). */
const picture = (game: Game, camera: Camera) => ({
  structure: drawnStructure(game, camera),
  vehicles: drawnVehicles(game, camera, game.replay ? 'replay' : 'test').filter((v) => v.look !== 'ghost'),
});

/** The effects a game draws on the frame its replay is on. */
function effectsOf(game: Game, camera: Camera) {
  const scenery = sceneryOf(game.level, camera, { look: 'replay', clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false });
  const fx: FxContext = { scenery, freeRect: { x: 0, y: 60, width: VIEW.width, height: 700 }, reducedMotion: false, clock: 0, snaps: [] };
  return frameEffects(game, camera, fx);
}

/**
 * The effects of a finished run on frame k, from its own frames, without its replay's player. (Effects merge with ones that start a
 * few frames later, so a run in progress lists them differently; the replay has always worked from the whole run.)
 */
function freshEffects(finished: Game, camera: Camera, k: number) {
  finished.replay = { player: { frame: k } } as Game['replay'];
  return effectsOf(finished, camera);
}

describe('AC-M19-26: the replay shows exactly what it showed before', () => {
  for (const run of runs()) {
    it(`AC-M19-26: ${run.name}: every frame, reached forward and backward, draws what a separate fresh run draws on that frame`, { timeout: 60_000 }, () => {
      const camera = cameraFor(run);
      const game = stopped(run);
      expect(game.result!.outcome, 'fixture check: the outcome').toBe(run.outcome);
      settleScene(game);
      game.openReplay();
      const p = game.replay!.player;
      expect(p.failureMark ? (p.failureMark.anchor ? 'anchor' : 'member') : null, 'fixture check: what fails').toBe(run.failure);
      expect(game.test!.sim.vehicles, 'fixture check: the vehicles').toHaveLength(run.vehicles);

      const fresh = started(run);
      const want: ReturnType<typeof picture>[] = [];
      p.seek(0);
      for (let k = 0; k <= p.lastFrame; k++) {
        if (k > 0) {
          fresh.test!.advance(1 / 60);
          p.seek(k);
        }
        expect(fresh.test!.sim.frameIndex, 'fixture check: the fresh run is on frame k').toBe(k);
        want.push(picture(fresh, camera));
        const d = difference(picture(game, camera), want[k]);
        if (d) throw new Error(`forward, frame ${k}: ${d}`);
      }
      expect(fresh.test!.ended, 'fixture check: the fresh run stops on the same frame').toBe(true);
      fresh.finishTest();
      let effects = 0;
      for (let k = p.lastFrame; k >= 0; k--) {
        p.seek(k);
        const d = difference(picture(game, camera), want[k]);
        if (d) throw new Error(`backward, frame ${k}: ${d}`);
        const list = freshEffects(fresh, camera, k);
        effects += list.length;
        const e = difference(effectsOf(game, camera), list);
        if (e) throw new Error(`backward, frame ${k}, effects: ${e}`);
      }
      for (let k = 0; k <= p.lastFrame; k++) {
        p.seek(k);
        const e = difference(effectsOf(game, camera), freshEffects(fresh, camera, k));
        if (e) throw new Error(`forward, frame ${k}, effects: ${e}`);
      }
      // The 12 m gap has no goal flag, so its convoy's win draws nothing.
      if (run.vehicles === 1) expect(effects, 'fixture check: some frames draw effects').toBeGreaterThan(0);
    });
  }

  for (const run of runs().filter((r) => r.failure)) {
    it(`AC-M19-26: ${run.name}: the halo, ringed joints and vehicle outlines are those of the moment of failure, wherever you came from`, () => {
      const camera = cameraFor(run);
      const game = stopped(run);
      settleScene(game);
      game.openReplay();
      const { player: p, highlight } = game.replay!;
      const mark = p.failureMark!;
      expect(p.frame, 'it opens at the moment of failure').toBe(mark.frame - 1);

      const fresh = started(run);
      while (fresh.test!.sim.frameIndex < mark.frame - 1) fresh.test!.advance(1 / 60);
      const outlines = fresh.test!.sim.vehicles.map((v) => ({ id: v.id, wheels: v.wheels }));
      const m = fresh.editor.design.members.find((q) => q.id === mark.member);
      expect(difference(highlight, { member: mark.member, anchor: mark.anchor, joints: m ? [m.a, m.b] : [mark.anchor], ghost: outlines })).toBeNull();

      const ghosts = () => drawnVehicles(game, camera, 'replay').filter((v) => v.look === 'ghost');
      const want = ghosts();
      expect(want, 'fixture check: an outline for each vehicle').toHaveLength(run.vehicles);
      for (const k of [p.lastFrame, 0, p.lastFrame >> 1, 1, mark.frame]) {
        p.seek(k);
        expect(difference(ghosts(), want), `the outlines on frame ${k}`).toBeNull();
        expect(difference(game.replay!.info().highlight, highlight), `the highlight on frame ${k}`).toBeNull();
      }
      p.jumpToFailure();
      expect(p.frame, 'and Jump to failure goes back there').toBe(mark.frame - 1);
      expect(difference(game.resultScene!.info().highlight, highlight), 'the scene behind the result panel has the same').toBeNull();
    });
  }

  it('AC-M19-26: replaying changes neither the result, its stars and cost, nor the SimResult, which a fresh run gives too', () => {
    for (const run of runs()) {
      const game = stopped(run);
      const result = structuredClone(game.result);
      const sim = structuredClone(game.test!.sim.result());
      settleScene(game);
      game.openReplay();
      const p = game.replay!.player;
      for (const k of [p.lastFrame, 0, p.lastFrame >> 1]) p.seek(k);
      game.closeReplay();
      expect(game.result, run.name).toEqual(result);
      expect(difference(game.test!.sim.result(), sim), run.name).toBeNull();
      expect(difference(stopped(run).test!.sim.result(), sim), `${run.name}: a fresh run`).toBeNull();
    }
  });
});
