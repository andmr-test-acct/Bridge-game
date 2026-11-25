// Integration (M7): TestSession → replay source → player → renderer, and the game flow from the result panel to
// the replay and back.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseLevelSpec } from '../../src/core/level';
import { Game } from '../../src/game';
import { Camera } from '../../src/render/camera';
import { DESIGN_COLOURS, drawDesign } from '../../src/render/design-renderer';
import { frameOf } from '../../src/replay/frame';
import { recordingContext } from '../support/fake-canvas';
import { REPO_ROOT } from '../support/repo';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
const warren = (material: 'wood' | 'steel') => {
  const d = JSON.parse(read('designs/balance-warren.json')) as { members: { material: string }[] };
  for (const m of d.members) if (m.material === 'wood') m.material = material;
  return JSON.stringify(d);
};

/** The 12 m gap with the Warren truss, tested to the end of its play-on, with the result panel up. */
function stoppedRun(material: 'wood' | 'steel', vehicles: string[]) {
  const game = new Game(parseLevelSpec({ ...JSON.parse(read('levels/balance-12m.json')), vehicles }));
  game.editor.loadDesign(warren(material));
  game.startTest();
  const live = game.test!;
  const liveFrames = [frameOf(live.sim)];
  while (!live.ended) {
    if (live.advance(1 / 60)) liveFrames.push(frameOf(live.sim));
  }
  game.finishTest();
  return { game, live, liveFrames };
}

describe('the replay in the game', () => {
  it('opens after a failure paused at the moment of failure, haloes the first failure, and shows the live frames', () => {
    const { game, live, liveFrames } = stoppedRun('wood', ['truck']);
    expect(game.result?.outcome).toBe('lose');
    game.openReplay();
    const view = game.replay!;
    const b = view.player.failureMark!.frame;
    expect(view.player.frame).toBe(b - 1);
    expect(view.player.playing).toBe(false);
    expect(view.highlight?.member).toBe(game.result!.failure!.memberId);
    expect(view.banner).toBe(game.result!.banner);
    expect(view.info().frameCount).toBe(liveFrames.length);
    for (const k of [0, b - 1, b, liveFrames.length - 1, 10]) {
      view.player.seek(k);
      expect(view.player.current()).toEqual(liveFrames[k]);
    }
    // getSim() still describes the stopped run.
    expect(game.test).toBe(live);
    expect(live.sim.frameIndex).toBe(liveFrames.length - 1);
  });

  it('the renderer draws the frame shown, the halo, the ringed joints and the see-through vehicle', () => {
    const { game } = stoppedRun('wood', ['truck']);
    game.openReplay();
    const view = game.replay!;
    view.player.seek(0);
    const camera = new Camera({ center: { x: 6, y: 0 }, zoom: 50, viewport: { width: 1000, height: 600 } });
    const { ctx, calls } = recordingContext();
    drawDesign(ctx, camera, game);
    const strokes = calls.filter((c) => c.op === 'set:strokeStyle').map((c) => c.args[0]);
    expect(strokes.filter((s) => s === DESIGN_COLOURS.highlight).length, 'halo plus two ringed joints').toBeGreaterThanOrEqual(3);
    expect(calls.some((c) => c.op === 'setLineDash' && (c.args[0] as number[]).length > 0), 'the dashed see-through vehicle').toBe(true);
    // Drawn where the replay's simulation is (frame 0), not where the stopped run ended.
    const anyJoint = game.editor.design.joints[0];
    const at = camera.worldToScreen(view.player.sim.position(anyJoint.id));
    expect(calls.some((c) => c.op === 'arc' && c.args[0] === at.x && c.args[1] === at.y)).toBe(true);
  });

  it('after a win it opens at frame 0 playing at the starting speed, with nothing highlighted', () => {
    const { game } = stoppedRun('steel', ['car']);
    expect(game.result?.outcome).toBe('win');
    game.setStartSpeed(0.25);
    game.openReplay();
    expect(game.replay!.player).toMatchObject({ frame: 0, playing: true, speed: 0.25 });
    expect(game.replay!.highlight).toBeNull();
    expect(game.replay!.info().banner).toBeNull();
  });

  it('closing goes back to the same result; every way back to Build drops the replay', () => {
    const { game } = stoppedRun('wood', ['truck']);
    const result = game.result;
    game.openReplay();
    game.replay!.player.seek(5);
    game.closeReplay();
    expect(game.replay).toBeNull();
    expect(game.result).toBe(result);
    expect(game.test).not.toBeNull();

    game.openReplay();
    game.leaveResult('back');
    expect(game.replay).toBeNull();
    expect(game.test).toBeNull();
    game.openReplay(); // nothing to replay in Build
    expect(game.replay).toBeNull();

    const again = stoppedRun('wood', ['truck']).game;
    again.openReplay();
    again.leaveResult('back'); // a new test from Build (Retry was removed by M8 decision 16)
    again.startTest();
    expect(again.replay).toBeNull();
    expect(again.test!.sim.frameIndex).toBe(0);

    const loaded = stoppedRun('wood', ['truck']).game;
    loaded.openReplay();
    loaded.loadLevel(loaded.level);
    expect(loaded.replay).toBeNull();
    expect(loaded.result).toBeNull();
  });

  it('the replay re-runs the design as tested, even if the editor were changed afterwards', () => {
    const { game, liveFrames } = stoppedRun('wood', ['truck']);
    game.editor.loadDesign(warren('steel')); // the UI never allows this during a test; the replay must not care
    game.openReplay();
    const view = game.replay!;
    expect(view.player.failureMark, 'still the wood run, which fails').not.toBeNull();
    view.player.seek(liveFrames.length - 1);
    expect(view.player.current()).toEqual(liveFrames[liveFrames.length - 1]);
  });
});
