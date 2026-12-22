// M7 acceptance: seeking is quick enough when the replay re-runs the test (AC-M7-14, decision 1).
// Revised 2026-11-30 for AC-M13-12: the longest run is 3,720 frames, a 60 s timeout plus the 2 s play-on after a loss (was 3,780).
//
// Contract: see rerun.test.ts for RunLog, ReplaySource, frameOf and the Simulation additions. src/replay/player.ts:
//   class ReplayPlayer {
//     constructor(source: ReplaySource)
//     readonly frame: number; readonly playing: boolean; readonly speed: number
//     readonly sim: Simulation (its own, on `frame`); readonly restarts: number
//     current(): ReplayFrame
//     play(): void; pause(): void; slowMotion(): void; step(direction: 1 | -1): void; seek(frame: number): void
//     jumpToFailure(): void; nextMark(): void; previousMark(): void
//     advance(realSeconds: number): void      like TestSession.advance, with the same 0.25 s cap per call
//   }
//   DOM-free. Seeking forward steps its simulation on; seeking backward re-runs from frame 0.
//
// The worst case is standingWarren(): 101 joints and 199 members on a support every fifth deck joint, so it stands
// under its own weight and the car for the whole run. (warren(50) alone collapses at the start.)
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { anchorsWithPiers } from '../../../src/core/level';
import { VEHICLES } from '../../../src/core/vehicles';
import { LEVELS } from '../../../src/levels';
import { createSimulation, Simulation } from '../../../src/physics/dynamic/simulation';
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

/** Plays a run to the end of its play-on with a RunLog, and returns its replay source. */
function sourceFor(make: () => Simulation): ReplaySource {
  const sim = make();
  const log = new RunLog(sim);
  let resultFrame: number | null = null;
  while (resultFrame === null || sim.frameIndex < resultFrame + PLAY_ON_FRAMES) {
    if (sim.frameIndex >= LONGEST) throw new Error('the run never reached a result');
    sim.step();
    log.capture();
    if (resultFrame === null && sim.outcome) resultFrame = Math.round(sim.result().duration * 60);
  }
  return { make, frameCount: log.frameCount, resultFrame: log.resultFrame!, marks: log.marks };
}

const seconds = (f: () => void) => {
  const t = performance.now();
  f();
  return (performance.now() - t) / 1000;
};

/** Seconds to the last frame. Revised 2026-12-22 (user): 1 s for the two biggest starter levels, 0.5 s for the rest. */
const END_LIMIT: Record<string, number> = { 'the-canyon': 1, 'last-crossing': 1 };

describe('AC-M7-14: seeking is quick', () => {
  for (const level of LEVELS) {
    const endLimit = END_LIMIT[level.id] ?? 0.5;
    it(`AC-M7-14: ${level.id}: seeking to the last frame takes under ${endLimit} s, and the median random seek under 0.25 s`, () => {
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
      expect(toEnd, `seek to the end ${toEnd.toFixed(3)} s (middle of ${ends.map((t) => t.toFixed(3)).join(', ')})`).toBeLessThan(endLimit);

      const next = random(7);
      const times: number[] = [];
      for (let i = 0; i < 20; i++) {
        const k = Math.floor(next() * source.frameCount);
        times.push(seconds(() => player.seek(k)));
        expect(player.current().index).toBe(k);
      }
      const s = median(times);
      expect(s, `median seek ${s.toFixed(3)} s`).toBeLessThan(0.25);
    });
  }

  it('AC-M7-14: on the standing 200-member bridge, seeking from the start to frame 3,720 takes under 4 s', () => {
    // The player only needs make() and the frame count to show a frame; 3,721 frames is the longest possible run.
    const source: ReplaySource = { make: bridge200, frameCount: LONGEST, resultFrame: LONGEST - 1 - PLAY_ON_FRAMES, marks: [] };
    const player = new ReplayPlayer(source);
    expect(player.sim.members.length).toBe(199);
    expect(player.sim.nodes.length).toBe(101);
    const s = seconds(() => player.seek(LONGEST - 1));
    expect(player.frame).toBe(LONGEST - 1);
    expect(player.restarts).toBe(0);
    expect(player.sim.result().broken, 'fixture check: the bridge stands for the whole run').toEqual([]);
    expect(player.sim.result().outcome, 'fixture check: the car crosses').toBe('win');
    expect(s, `seek to frame 3,720 took ${s.toFixed(2)} s`).toBeLessThan(4);
  });

  it('AC-M7-14: playing and stepping forward cost one simulation step per frame, with no restart', () => {
    let steps = 0;
    const make = () => {
      const sim = bridge200();
      const step = sim.step.bind(sim);
      sim.step = () => {
        steps++;
        step();
      };
      return sim;
    };
    const player = new ReplayPlayer({ make, frameCount: LONGEST, resultFrame: LONGEST - 1 - PLAY_ON_FRAMES, marks: [] });
    player.seek(100);
    expect(steps).toBe(100);
    player.step(1);
    expect(steps).toBe(101);
    player.play();
    player.advance(0.25);
    expect(player.frame).toBe(116);
    expect(steps, '15 frames at 1× cost 15 steps').toBe(116);
    player.slowMotion();
    player.advance(0.25);
    expect(player.frame, '¼×: 0.25 s is 3.75 frames, so 3 whole frames').toBe(119);
    expect(steps).toBe(player.frame);
    expect(player.restarts).toBe(0);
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
