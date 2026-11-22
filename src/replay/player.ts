// The replay player (M7, decision 1): it shows frame k by running a fresh simulation k frames. Seeking forward
// steps its simulation on; seeking backward re-runs from frame 0. DOM-free.
import type { Simulation } from '../physics/dynamic/simulation';
import { frameOf, type ReplayFrame } from './frame';
import type { ReplayMark } from './run-log';

export const REPLAY_SLOW_MOTION = 0.25;
/** Real time beyond this in one call is dropped, as in TestSession. */
const MAX_FRAME_SECONDS = 0.25;

/** What a replay needs: a way to rebuild the run's simulation, plus the run's length and marks. */
export interface ReplaySource {
  make(): Simulation;
  frameCount: number;
  resultFrame: number | null;
  marks: readonly ReplayMark[];
}

export class ReplayPlayer {
  playing = false;
  speed = 1;
  private simulation: Simulation;
  private restartCount = 0;
  private pending = 0;
  private readonly markFrames: number[];

  constructor(readonly source: ReplaySource) {
    this.simulation = source.make();
    this.markFrames = [...new Set(source.marks.map((m) => m.frame))].sort((a, b) => a - b);
  }

  /** The frame shown. */
  get frame(): number {
    return this.simulation.frameIndex;
  }

  /** The player's own simulation, on the frame shown. */
  get sim(): Simulation {
    return this.simulation;
  }

  /** How many times it has re-run from frame 0. */
  get restarts(): number {
    return this.restartCount;
  }

  get lastFrame(): number {
    return Math.max(0, this.source.frameCount - 1);
  }

  current(): ReplayFrame {
    return frameOf(this.simulation);
  }

  /** The `failure` mark, if anything broke. */
  get failureMark(): ReplayMark | null {
    return this.source.marks.find((m) => m.kind === 'failure') ?? null;
  }

  /** The moment of failure: the last frame before the first break. */
  get failureFrame(): number | null {
    const m = this.failureMark;
    return m ? Math.max(0, m.frame - 1) : null;
  }

  seek(frame: number): void {
    const k = Math.min(this.lastFrame, Math.max(0, Math.round(frame)));
    if (k < this.frame) {
      this.simulation = this.source.make();
      this.restartCount++;
    }
    while (this.frame < k) this.simulation.step();
  }

  step(direction: 1 | -1): void {
    this.pause();
    this.seek(this.frame + direction);
  }

  play(): void {
    this.start(1);
  }

  slowMotion(): void {
    this.start(REPLAY_SLOW_MOTION);
  }

  pause(): void {
    this.playing = false;
    this.pending = 0;
  }

  /** Pause if playing; otherwise play at the current speed. */
  togglePause(): void {
    if (this.playing) this.pause();
    else this.start(this.speed);
  }

  jumpToFailure(): void {
    const f = this.failureFrame;
    this.pause();
    if (f !== null) this.seek(f);
  }

  /** The nearest mark frame after the frame shown, or null. */
  get nextMarkFrame(): number | null {
    return this.markFrames.find((f) => f > this.frame) ?? null;
  }

  /** The nearest mark frame before the frame shown, or null. */
  get previousMarkFrame(): number | null {
    for (let i = this.markFrames.length - 1; i >= 0; i--) if (this.markFrames[i] < this.frame) return this.markFrames[i];
    return null;
  }

  nextMark(): void {
    const f = this.nextMarkFrame;
    this.pause();
    if (f !== null) this.seek(f);
  }

  previousMark(): void {
    const f = this.previousMarkFrame;
    this.pause();
    if (f !== null) this.seek(f);
  }

  /** Advance by `realSeconds` of wall-clock time while playing; returns the frames moved. Stops on the last frame. */
  advance(realSeconds: number): number {
    if (!this.playing || !(realSeconds > 0)) return 0;
    this.pending += Math.min(realSeconds, MAX_FRAME_SECONDS) * this.speed;
    const dt = this.simulation.dt;
    let frames = 0;
    while (this.pending >= dt - 1e-12 && this.frame < this.lastFrame) {
      this.simulation.step();
      this.pending -= dt;
      frames++;
    }
    if (this.frame >= this.lastFrame) this.pause();
    return frames;
  }

  private start(speed: number): void {
    if (this.frame >= this.lastFrame) this.seek(0);
    this.speed = speed;
    this.playing = true;
  }
}
