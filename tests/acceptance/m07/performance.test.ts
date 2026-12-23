// Replay fix revision, 2026-12-23 (review R1; AC-M7-14 as revised): seeks look up a kept frame, so every limit is 10 ms (was 0.5 or 1 s,
// 0.25 s and 4 s), and playing and stepping cost no simulation step.
// M7 acceptance: seeking is quick (AC-M7-14).
// Revised 2026-11-30 for AC-M13-12: the longest run is 3,720 frames, a 60 s timeout plus the 2 s play-on after a loss (was 3,780).
//
// Contract: see rerun.test.ts for RunLog, ReplaySource, frameOf and the Simulation additions. src/replay/player.ts:
//   class ReplayPlayer {
//     constructor(source: ReplaySource)
//     readonly frame: number; readonly playing: boolean; readonly speed: number
//     readonly sim (the frame shown, read as a simulation is)
//     current(): ReplayFrame
//     play(): void; pause(): void; slowMotion(): void; step(direction: 1 | -1): void; seek(frame: number): void
//     jumpToFailure(): void; nextMark(): void; previousMark(): void
//     advance(realSeconds: number): void      like TestSession.advance, with the same 0.25 s cap per call
//   }
//   DOM-free. Seeking either way only changes which kept frame is shown.
//
// The worst case is standingWarren(): 101 joints and 199 members on a support every fifth deck joint, so it stands
// under its own weight and the car for the whole run. (warren(50) alone collapses at the start.)
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { anchorsWithPiers } from '../../../src/core/level';
import { VEHICLES } from '../../../src/core/vehicles';
import { LEVELS } from '../../../src/levels';
import { createSimulation, Simulation } from '../../../src/physics/dynamic/simulation';
import { frameOf } from '../../../src/replay/frame';
import { ReplayPlayer, type ReplaySource } from '../../../src/replay/player';
import { RunLog } from '../../../src/replay/run-log';
import { median, standingWarren } from '../../support/trusses';

/** The longest run with the default 60 s time limit, plus the 2 s play-on after a loss: frames 0 to 3,720. */
const LONGEST = 62 * 60 + 1;
const PLAY_ON_FRAMES = 120;

const bridge200 = () => new Simulation(standingWarren(), { vehicles: [{ vehicle: VEHICLES.car }] });

/** A small deterministic random number generator (mulberry32), so the "random" frames are the same on every run. */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Plays a run to the end of its play-on with a RunLog, keeping its frames, and returns its replay source. */
function sourceFor(make: () => Simulation): ReplaySource {
  const sim = make();
  const log = new RunLog(sim);
  const frames = [frameOf(sim)]; // Replay fix revision
  let resultFrame: number | null = null;
  while (resultFrame === null || sim.frameIndex < resultFrame + PLAY_ON_FRAMES) {
    if (sim.frameIndex >= LONGEST) throw new Error('the run never reached a result');
    sim.step();
    log.capture();
    frames.push(frameOf(sim)); // Replay fix revision
    if (resultFrame === null && sim.outcome) resultFrame = Math.round(sim.result().duration * 60);
  }
  return { make, sim, frames, frameCount: log.frameCount, resultFrame: log.resultFrame!, marks: log.marks };
}

const seconds = (f: () => void) => {
  const t = performance.now();
  f();
  return (performance.now() - t) / 1000;
};

/** Seconds: every seek's limit (Replay fix revision: was 0.5 or 1 s to the end, 0.25 s for a random seek, 4 s for the worst case). */
const LIMIT = 0.01;

describe('AC-M7-14: seeking is quick', () => {
  for (const level of LEVELS) {
    it(`AC-M7-14: ${level.id}: seeking to the last frame takes under 10 ms, and so does the median random seek`, () => {
      const anchorIds = anchorsWithPiers(level, (level.pierSlots ?? []).map((p) => p.id)).map((a) => a.id);
      const design = parseDesign(JSON.stringify(level.reference), { anchorIds });
      const source = sourceFor(() => createSimulation(level, design));
      expect(source.marks.find((m) => m.kind === 'result'), 'fixture check: the reference run has a result').toBeTruthy();

      // Revised 2026-12-07 (user, test-speed decision 3): the middle of three timings, each from a fresh player, so one
      // slow moment on a busy machine doesn't fail it.
      let player = new ReplayPlayer(source);
      const ends: number[] = [];
      for (let i = 0; i < 3; i++) {
        player = new ReplayPlayer(source);
        ends.push(seconds(() => player.seek(source.frameCount - 1)));
        expect(player.frame).toBe(source.frameCount - 1);
      }
      const toEnd = median(ends);
      expect(toEnd, `seek to the end ${toEnd.toFixed(5)} s (middle of ${ends.map((t) => t.toFixed(5)).join(', ')})`).toBeLessThan(LIMIT);

      const next = random(7);
      const times: number[] = [];
      for (let i = 0; i < 20; i++) {
        const k = Math.floor(next() * source.frameCount);
        times.push(seconds(() => player.seek(k)));
        expect(player.current().index).toBe(k);
      }
      const s = median(times);
      expect(s, `median seek ${s.toFixed(5)} s`).toBeLessThan(LIMIT);
    });
  }

  // Replay fix revision: these two shared nothing before; now they share one longest run and its frames.
  describe('on the standing 200-member bridge, over the longest run', () => {
    let source: ReplaySource;
    beforeAll(() => {
      const sim = bridge200();
      const frames = [frameOf(sim)];
      while (frames.length < LONGEST) {
        sim.step();
        frames.push(frameOf(sim));
      }
      expect(sim.members.length).toBe(199);
      expect(sim.nodes.length).toBe(101);
      expect(sim.result().broken, 'fixture check: the bridge stands for the whole run').toEqual([]);
      expect(sim.result().outcome, 'fixture check: the car crosses').toBe('win');
      source = { make: bridge200, sim, frames, frameCount: LONGEST, resultFrame: LONGEST - 1 - PLAY_ON_FRAMES, marks: [] };
    }, 30_000);

    it('AC-M7-14: seeking from the start to frame 3,720, and back to the start, each take under 10 ms', () => {
      const player = new ReplayPlayer(source);
      const there = seconds(() => player.seek(LONGEST - 1));
      expect(player.current().index).toBe(LONGEST - 1);
      const back = seconds(() => player.seek(0));
      expect(player.current().index).toBe(0);
      expect(there, `to frame 3,720: ${there.toFixed(5)} s`).toBeLessThan(LIMIT);
      expect(back, `back to the start: ${back.toFixed(5)} s`).toBeLessThan(LIMIT);
    });

    it('AC-M7-14: playing and stepping cost no simulation step', () => {
      const step = vi.spyOn(Simulation.prototype, 'step');
      const player = new ReplayPlayer(source);
      player.seek(100);
      player.step(1);
      expect(player.frame).toBe(101);
      player.play();
      player.advance(0.25);
      expect(player.frame, '15 frames at 1×').toBe(116);
      player.slowMotion();
      player.advance(0.25);
      expect(player.frame, '¼×: 0.25 s is 3.75 frames, so 3 whole frames').toBe(119);
      player.step(-1);
      expect(player.frame).toBe(118);
      expect(step).not.toHaveBeenCalled();
      step.mockRestore();
    });
  });

  it('AC-M7-14: keeping the run log adds at most 0.5 ms to the median 200-member frame, which stays under 8 ms', () => {
    const plain = bridge200();
    const logged = bridge200();
    const log = new RunLog(logged);
    for (let i = 0; i < 30; i++) {
      plain.step();
      logged.step();
      log.capture();
    }
    const without: number[] = [];
    const withLog: number[] = [];
    for (let i = 0; i < 120; i++) {
      let t = performance.now();
      plain.step();
      without.push(performance.now() - t);
      t = performance.now();
      logged.step();
      log.capture();
      withLog.push(performance.now() - t);
    }
    const a = median(without);
    const b = median(withLog);
    expect(b - a, `median frame ${a.toFixed(3)} ms without the log, ${b.toFixed(3)} ms with`).toBeLessThanOrEqual(0.5);
    expect(b).toBeLessThan(8);
  });
});
