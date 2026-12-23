// Replay fix acceptance (review R1): the replay runs no physics (AC-M19-24), and the frames it shows are the test's own and go when
// you leave (AC-M19-27, the logic half; the memory half is in replay-memory.spec.ts).
//
// Contract (docs/acceptance/M07-replay.md, Conventions, revised 2026-12-23; docs/acceptance/M19-usability.md, "Replay fix"):
//   src/ui/test-session.ts   TestSession.frames: every frame of the run, frame 0 first (exists already).
//                            TestSession.replaySource gains `sim` (the run's own, for IDs and dt) and `frames` (the run's own array).
//   src/replay/player.ts     ReplayPlayer.current() returns the kept frame itself, not a copy. No simulation, no `restarts`.
//   src/ui/result-scene.ts   ResultScene keeps `ready` and `work()`, which the app's frame loop calls.
// Counted, not timed: every Simulation.step(), and every createSimulation() (what TestSession builds simulations with).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as dynamic from '../../../src/physics/dynamic/simulation';
import { runs, settleScene, started, stopped } from './support/replay-fix';

vi.mock('../../../src/physics/dynamic/simulation', async (original) => {
  const m = await original<typeof dynamic>();
  return { ...m, createSimulation: vi.fn(m.createSimulation) };
});

const step = vi.spyOn(dynamic.Simulation.prototype, 'step');
const build = vi.mocked(dynamic.createSimulation);
const reset = () => {
  step.mockClear();
  build.mockClear();
};
const physics = () => ({ steps: step.mock.calls.length, built: build.mock.calls.length });
const NONE = { steps: 0, built: 0 };

beforeEach(reset);
afterEach(reset);

const [win, loss] = runs();

describe('AC-M19-24: the replay runs no physics', () => {
  for (const run of [win, loss]) {
    it(`AC-M19-24: ${run.name}: the scene behind the result panel, opening the replay, every control both ways, and closing it step and build no simulation`, () => {
      const game = stopped(run);
      expect(game.result!.outcome, 'fixture check').toBe(run.outcome);
      expect(physics().steps, 'fixture check: the counter sees the test run').toBe(game.test!.sim.frameIndex);
      expect(physics().built, 'fixture check: the counter sees the test’s simulation being built').toBeGreaterThanOrEqual(1);
      const last = game.test!.sim.frameIndex;

      // The counters start again just before the run stops for good, so building the result scene counts too.
      const again = started(run);
      while (!again.test!.ended) again.test!.advance(1 / 60);
      reset();
      again.finishTest();
      settleScene(again);
      expect(physics(), 'the scene behind the result panel').toEqual(NONE);

      again.openReplay();
      const p = again.replay!.player;
      expect(physics(), 'opening').toEqual(NONE);
      const did = (what: string, frame: number | null, act: () => void) => {
        act();
        if (frame !== null) expect(p.frame, `${what}: the frame shown`).toBe(frame);
        expect(p.current().index, `${what}: current() is that frame`).toBe(p.frame);
        expect(physics(), what).toEqual(NONE);
      };
      did('jump to the end', last, () => p.seek(last));
      did('step back', last - 1, () => p.step(-1));
      did('step forward after going back', last, () => p.step(1));
      did('jump back to the middle', last >> 1, () => p.seek(last >> 1));
      did('play from there', (last >> 1) + 15, () => {
        p.play();
        p.advance(0.25);
      });
      did('slow-mo', (last >> 1) + 18, () => {
        p.slowMotion();
        p.advance(0.25);
      });
      did('jump forward after going back', last, () => p.seek(last));
      did('play at the end starts again', 0, () => p.play());
      did('next mark', null, () => p.nextMark());
      did('previous mark', null, () => {
        p.seek(last);
        p.previousMark();
      });
      did('jump to failure', run.failure ? p.failureFrame! : null, () => p.jumpToFailure());
      again.closeReplay();
      settleScene(again);
      expect(physics(), 'closing').toEqual(NONE);
      again.openReplay();
      expect(physics(), 'opening it again').toEqual(NONE);
    });
  }
});

describe('AC-M19-27: the frames are the test’s own, and go when you leave', () => {
  it('AC-M19-27: opening the replay copies no frames, and using it changes none', () => {
    const game = stopped(loss);
    const frames = game.test!.frames;
    const before = structuredClone(frames);
    settleScene(game);
    game.openReplay();
    const p = game.replay!.player;
    for (let k = p.lastFrame; k >= 0; k--) {
      p.seek(k);
      expect(p.current(), `frame ${k} is the kept frame itself`).toBe(frames[k]);
    }
    p.play();
    for (let i = 0; i < 20; i++) p.advance(0.25);
    game.replay!.info().vehicles[0].wheels[0].x = 999; // what the replay hands out can't reach the frames either
    game.closeReplay();
    expect(game.test!.frames, 'the same list').toBe(frames);
    expect(frames, 'with the same values').toEqual(before);
  });

  it('AC-M19-27: Back to build, another test and changing level each drop the test, its frames, the replay and the result scene', () => {
    const gone = (game: ReturnType<typeof stopped>) => [game.test, game.replay, game.resultScene, game.result];
    const open = () => {
      const game = stopped(loss);
      settleScene(game);
      game.openReplay();
      expect(gone(game).every((x) => x !== null), 'fixture check: all four are there with the replay open').toBe(true);
      return game;
    };
    const back = open();
    const old = back.test!.frames;
    back.leaveResult('back');
    expect(gone(back), 'Back to build').toEqual([null, null, null, null]);
    back.startTest();
    expect(back.test!.frames, 'another test has its own frames').not.toBe(old);
    expect(back.test!.frames).toHaveLength(1);
    expect([back.replay, back.resultScene, back.result]).toEqual([null, null, null]);

    const moved = open();
    moved.loadLevel(win.level);
    expect(gone(moved), 'changing level').toEqual([null, null, null, null]);
  });
});
