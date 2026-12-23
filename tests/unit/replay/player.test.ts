// Replay fix revision, 2026-12-23 (review R1): the player shows kept frames, so the stand-ins are frames, not a stepping simulation.
// Unit: the replay player (M7) on stand-in frames that hold only their index.
import { describe, expect, it, vi } from 'vitest';
import type { Simulation } from '../../../src/physics/dynamic/simulation';
import type { ReplayFrame } from '../../../src/replay/frame';
import { ReplayPlayer, type ReplaySource } from '../../../src/replay/player';
import type { ReplayMark } from '../../../src/replay/run-log';

const mark = (kind: ReplayMark['kind'], frame: number, member: string | null = null): ReplayMark => ({ kind, frame, member, anchor: null });

function player(frameCount = 400, marks: ReplayMark[] = []) {
  const frames = Array.from({ length: frameCount }, (_, index) => ({ index, vehicles: [] }) as unknown as ReplayFrame);
  const sim = { dt: 1 / 60, nodes: [], members: [], supportIds: [], vehicles: [] } as unknown as Simulation;
  const make = vi.fn((): Simulation => {
    throw new Error('the replay builds no simulation');
  });
  const source: ReplaySource = { make, sim, frames, frameCount, resultFrame: frameCount - 121, marks };
  return { p: new ReplayPlayer(source), frames, make };
}

describe('ReplayPlayer: seeking', () => {
  it('shows the kept frame asked for, forward and backward, and builds no simulation', () => {
    const { p, frames, make } = player();
    for (const k of [120, 200, 30, 30, 0, 399]) {
      p.seek(k);
      expect(p.frame).toBe(k);
      expect(p.current()).toBe(frames[k]);
      expect(p.sim.frameIndex).toBe(k);
    }
    expect(make).not.toHaveBeenCalled();
  });

  it('clamps and rounds to a frame of the run', () => {
    const { p } = player(100);
    p.seek(1e6);
    expect(p.frame).toBe(99);
    p.seek(-5);
    expect(p.frame).toBe(0);
    p.seek(10.6);
    expect(p.frame).toBe(11);
  });
});

describe('ReplayPlayer: playing', () => {
  it('plays at 1× or ¼× of real time, with a 0.25 s cap per call', () => {
    const { p } = player();
    p.play();
    expect(p.advance(0.25)).toBe(15);
    p.slowMotion();
    expect(p.advance(0.25)).toBe(3); // 3.75 frames: the rest carries over
    expect(p.advance(0.25)).toBe(4);
    p.play();
    expect(p.advance(10)).toBe(15);
    expect(p.speed).toBe(1);
  });

  it('does nothing while paused; pause and togglePause keep the speed', () => {
    const { p } = player();
    expect(p.advance(0.25)).toBe(0);
    p.slowMotion();
    p.togglePause();
    expect(p.playing).toBe(false);
    expect(p.advance(0.25)).toBe(0);
    p.togglePause();
    expect(p).toMatchObject({ playing: true, speed: 0.25 });
  });

  it('stops, paused, on the last frame; Play from there starts again from frame 0', () => {
    const { p } = player(100);
    p.seek(95);
    p.play();
    p.advance(0.25);
    expect(p.frame).toBe(99);
    expect(p.playing).toBe(false);
    p.play();
    expect(p.frame).toBe(0);
    expect(p.playing).toBe(true);
  });

  it('steps one frame and pauses, and does nothing past either end', () => {
    const { p } = player(100);
    p.play();
    p.step(1);
    expect(p).toMatchObject({ frame: 1, playing: false });
    p.step(-1);
    p.step(-1);
    expect(p.frame).toBe(0);
    p.seek(99);
    p.step(1);
    expect(p.frame).toBe(99);
  });
});

describe('ReplayPlayer: marks', () => {
  const marks = [mark('failure', 130, 'M3'), mark('break', 150, 'M4'), mark('break', 150, 'M5'), mark('result', 160)];

  it('jumps to the moment of failure, the frame before the break, paused', () => {
    const { p } = player(400, marks);
    expect(p.failureFrame).toBe(129);
    p.play();
    p.jumpToFailure();
    expect(p).toMatchObject({ frame: 129, playing: false });
  });

  it('goes to the nearest mark each way; marks on one frame count once; none past the ends', () => {
    const { p } = player(400, marks);
    expect(p.previousMarkFrame).toBeNull();
    const seen: number[] = [];
    while (p.nextMarkFrame !== null) {
      p.nextMark();
      seen.push(p.frame);
    }
    expect(seen).toEqual([130, 150, 160]);
    p.previousMark();
    expect(p.frame).toBe(150);
    p.seek(140);
    p.previousMark();
    expect(p.frame).toBe(130);
  });

  it('a run without a failure mark has no moment of failure', () => {
    const { p } = player(400, [mark('result', 219)]);
    expect(p.failureMark).toBeNull();
    expect(p.failureFrame).toBeNull();
    p.seek(50);
    p.jumpToFailure();
    expect(p.frame).toBe(50);
  });
});
