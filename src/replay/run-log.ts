// The run log (M7, decision 1): while a test runs it notes the frame of each break and of the result, and nothing
// per frame. The frames themselves are kept by the test (TestSession), and the replay shows those. DOM-free.
import type { Simulation } from '../physics/dynamic/simulation';

export interface ReplayMark {
  kind: 'failure' | 'break' | 'result';
  frame: number;
  member: string | null;
  anchor: string | null;
}

export class RunLog {
  private count: number;
  private result: number | null = null;
  private seenBreaks = 0;
  private hasFailure = false;
  private readonly list: ReplayMark[] = [];

  constructor(private readonly sim: Simulation) {
    this.count = sim.frameIndex + 1;
    this.capture();
  }

  /** Call after every sim.step(). A break shows first on the frame whose step contained it: the frame now shown. */
  capture(): void {
    const sim = this.sim;
    this.count = sim.frameIndex + 1;
    const breaks = sim.breaks;
    if (breaks.length > this.seenBreaks) {
      const failure = sim.result().failure;
      for (let i = this.seenBreaks; i < breaks.length; i++) {
        const b = breaks[i];
        const member = b.member ?? null;
        const anchor = b.anchor ?? null;
        const isFailure =
          !this.hasFailure && !!failure && ((member !== null && member === failure.memberId) || (anchor !== null && anchor === failure.anchorId));
        if (isFailure) this.hasFailure = true;
        this.list.push({ kind: isFailure ? 'failure' : 'break', frame: sim.frameIndex, member, anchor });
      }
      this.seenBreaks = breaks.length;
    }
    if (this.result === null && sim.outcome) {
      this.result = Math.round(sim.result().duration * 60);
      this.list.push({ kind: 'result', frame: this.result, member: null, anchor: null });
    }
  }

  /** Frames seen so far, frame 0 included. */
  get frameCount(): number {
    return this.count;
  }

  /** The frame of the result, or null before it. */
  get resultFrame(): number | null {
    return this.result;
  }

  get marks(): ReplayMark[] {
    return this.list;
  }
}
