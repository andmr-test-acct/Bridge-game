// Unit: building the marks (M7) from a stand-in simulation's breaks and result.
import { describe, expect, it } from 'vitest';
import type { BreakEvent, FailureInfo, Simulation } from '../../../src/physics/dynamic/simulation';
import { frameTime } from '../../../src/replay/frame';
import { RunLog } from '../../../src/replay/run-log';
import { replayClockText } from '../../../src/ui/replay-view';

class FakeSim {
  frameIndex = 0;
  breaks: BreakEvent[] = [];
  outcome: { outcome: 'win' | 'lose' } | null = null;
  duration = 0;
  failure: Partial<FailureInfo> | null = null;
  result() {
    return { duration: this.duration, failure: this.failure };
  }
  /** Step to the next frame, with these breaks during it. */
  step(breaks: BreakEvent[] = []) {
    this.breaks.push(...breaks);
    this.frameIndex++;
  }
}

function setup() {
  const sim = new FakeSim();
  const log = new RunLog(sim as unknown as Simulation);
  const step = (breaks: BreakEvent[] = []) => {
    sim.step(breaks);
    log.capture();
  };
  return { sim, log, step };
}

describe('RunLog', () => {
  it('counts frames from frame 0, and marks the result at round(duration × 60)', () => {
    const { sim, log, step } = setup();
    expect(log.frameCount).toBe(1);
    expect(log.marks).toEqual([]);
    for (let i = 0; i < 10; i++) step();
    sim.outcome = { outcome: 'win' };
    sim.duration = 11 / 60 - 1e-12;
    step();
    expect(log.resultFrame).toBe(11);
    step();
    expect(log.frameCount).toBe(13);
    expect(log.marks).toEqual([{ kind: 'result', frame: 11, member: null, anchor: null }]);
  });

  it("marks the failure's member as the one failure, every other break as a break, at the frame that shows it", () => {
    const { sim, log, step } = setup();
    step();
    sim.failure = { memberId: 'M2', anchorId: null };
    step([{ member: 'M2', time: 1 / 60, mode: 'tension' }]);
    step([
      { member: 'M3', time: 2 / 60, mode: 'buckling' },
      { member: 'M4', time: 2 / 60 + 0.001, mode: 'tension' },
    ]);
    expect(log.marks).toEqual([
      { kind: 'failure', frame: 2, member: 'M2', anchor: null },
      { kind: 'break', frame: 3, member: 'M3', anchor: null },
      { kind: 'break', frame: 3, member: 'M4', anchor: null },
    ]);
  });

  it('marks an anchor pull-out by its anchor', () => {
    const { sim, log, step } = setup();
    sim.failure = { memberId: null, anchorId: 'S1' };
    step([{ anchor: 'S1', time: 0, mode: 'anchor_pullout' }]);
    expect(log.marks).toEqual([{ kind: 'failure', frame: 1, member: null, anchor: 'S1' }]);
  });

  it('breaks after a win are breaks, not failures', () => {
    const { sim, log, step } = setup();
    sim.outcome = { outcome: 'win' };
    sim.duration = 1 / 60;
    step();
    step([{ member: 'M1', time: 2 / 60, mode: 'tension' }]);
    expect(log.marks.map((m) => m.kind)).toEqual(['result', 'break']);
  });
});

describe('Frames and the clock', () => {
  it('frame k is at k / 60 s; the clock shows two decimals', () => {
    expect(frameTime(0)).toBe(0);
    expect(frameTime(90)).toBe(1.5);
    expect(replayClockText(0)).toBe('0.00 s');
    expect(replayClockText(741)).toBe('12.35 s');
    expect(replayClockText(3780)).toBe('63.00 s');
  });
});
