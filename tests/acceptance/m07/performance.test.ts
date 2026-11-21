// M7 acceptance: the recording's memory budget (AC-M7-01), and recording and seeking speed (AC-M7-14).
//
// Contract: see recording.test.ts for Recorder and the Simulation additions. src/replay/player.ts exports
//   class ReplayPlayer {
//     constructor(recording: Recorder)
//     readonly frame: number; readonly playing: boolean; readonly speed: number
//     play(): void; pause(): void; slowMotion(): void; step(direction: 1 | -1): void; seek(frame: number): void
//     jumpToFailure(): void; nextMark(): void; previousMark(): void
//     advance(realSeconds: number): void      like TestSession.advance, with the same 0.25 s cap per call
//   }
//   DOM-free. The replay shows recorded frames and never re-runs the simulation.
//   Recorder.capture() records whenever it is called: stopping at the end of the play-on is TestSession's job, so
//   the tests below drive a Recorder directly for exactly 3,781 frames.
//
// The 200-member bridge is AC-M5-18's warren(50): 101 joints and 199 members, with a car. (Its 100 m span is far
// beyond what it can carry, so it collapses at once and the car falls; that doesn't change what a frame holds.)
import { describe, expect, it } from 'vitest';
import { VEHICLES } from '../../../src/core/vehicles';
import { Simulation } from '../../../src/physics/dynamic/simulation';
import { ReplayPlayer } from '../../../src/replay/player';
import { Recorder } from '../../../src/replay/recorder';
import { median, warren } from '../../support/trusses';

/** The longest run with the default 60 s time limit, plus the 3 s play-on: frames 0 to 3,780. */
const LONGEST = 63 * 60 + 1;
const MB = 1_000_000;

const bridge200 = () => new Simulation({ ...warren(50), loads: [] }, { vehicles: [{ vehicle: VEHICLES.car }] });

let longest: { sim: Simulation; rec: Recorder } | null = null;
/** The 3,781-frame recording of the 200-member bridge, made once and shared by the tests below. */
function longestRecording(): { sim: Simulation; rec: Recorder } {
  if (!longest) {
    const sim = bridge200();
    const rec = new Recorder(sim);
    while (rec.frameCount < LONGEST) {
      sim.step();
      rec.capture();
    }
    longest = { sim, rec };
  }
  return longest;
}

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

describe('AC-M7-01: the memory budget', () => {
  // Assumes decision 7: the memory cap is 20 MB at full precision (Float64Array positions and utilisation).
  it('AC-M7-01: 3,781 frames of the 200-member bridge with a car take at most 20 MB (byteLength)', () => {
    const { sim, rec } = longestRecording();
    expect(sim.members.length).toBe(199);
    expect(sim.nodes.length).toBe(101);
    expect(rec.frameCount).toBe(LONGEST);
    expect(rec.frame(LONGEST - 1).index).toBe(LONGEST - 1);
    expect(rec.frame(LONGEST - 1).vehicles, 'the car is in every frame').toHaveLength(1);
    // byteLength measures what is really kept: at least the positions, utilisations and flags of every frame.
    const leastPerFrame = sim.nodes.length * 2 * 8 + sim.members.length * (8 + 1) + sim.supportIds.length;
    expect(rec.byteLength).toBeGreaterThanOrEqual(LONGEST * leastPerFrame);
    expect(rec.byteLength, `${(rec.byteLength / MB).toFixed(1)} MB`).toBeLessThanOrEqual(20 * MB);
  });
});

describe('AC-M7-14: recording and seeking are quick', () => {
  it('AC-M7-14: recording adds at most 0.5 ms to the median 200-member frame, which stays under 8 ms', () => {
    const plain = bridge200();
    const recorded = bridge200();
    const rec = new Recorder(recorded);
    for (let i = 0; i < 30; i++) {
      plain.step();
      recorded.step();
      rec.capture();
    }
    const without: number[] = [];
    const withRecording: number[] = [];
    for (let i = 0; i < 120; i++) {
      let t = performance.now();
      plain.step();
      without.push(performance.now() - t);
      t = performance.now();
      recorded.step();
      rec.capture();
      withRecording.push(performance.now() - t);
    }
    const a = median(without);
    const b = median(withRecording);
    expect(b - a, `median frame ${a.toFixed(3)} ms without recording, ${b.toFixed(3)} ms with`).toBeLessThanOrEqual(0.5);
    expect(b).toBeLessThan(8);
  });

  it('AC-M7-14: in the 3,781-frame recording, the median of 100 seeks to random frames (building the frame) is under 1 ms', () => {
    const { rec } = longestRecording();
    const player = new ReplayPlayer(rec);
    const next = random(7);
    const times: number[] = [];
    for (let i = 0; i < 100; i++) {
      const k = Math.floor(next() * rec.frameCount);
      const t = performance.now();
      player.seek(k);
      const f = rec.frame(player.frame);
      times.push(performance.now() - t);
      expect(f.index).toBe(k);
    }
    const ms = median(times);
    expect(ms, `median seek ${ms.toFixed(3)} ms`).toBeLessThan(1);
  });

  // Assumes decision 1: the replay shows recorded frames and never re-simulates.
  it('AC-M7-14: seeking, stepping, jumping and playing never re-run the simulation', () => {
    const { sim, rec } = longestRecording();
    const at = sim.frameIndex;
    const step = sim.step;
    sim.step = () => {
      throw new Error('the replay re-ran the simulation');
    };
    try {
      const player = new ReplayPlayer(rec);
      for (const k of [3780, 0, 1234, 1233, 2500]) {
        player.seek(k);
        expect(player.frame).toBe(k);
      }
      player.step(1);
      expect(player.frame).toBe(2501);
      player.step(-1);
      player.step(-1);
      expect(player.frame).toBe(2499);
      player.nextMark();
      player.previousMark();
      player.jumpToFailure();
      player.seek(100);
      player.play();
      player.advance(0.25);
      expect(player.frame).toBe(115);
      expect(sim.frameIndex).toBe(at);
    } finally {
      sim.step = step;
    }
  });
});
