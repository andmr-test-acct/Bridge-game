// The replay player (M7): it shows frame k by looking it up in the frames the test kept. It runs no simulation, so
// seeking backward costs the same as forward (AC-M19-24 and 25). DOM-free.
import type { Simulation } from '../physics/dynamic/simulation';
import type { ReplayFrame } from './frame';
import type { ReplayMark } from './run-log';

export const REPLAY_SLOW_MOTION = 0.25;
/** Real time beyond this in one call is dropped, as in TestSession. */
const MAX_FRAME_SECONDS = 0.25;

/** What a replay needs: the run's frames, its length and its marks. */
export interface ReplaySource {
  /** Builds a simulation identical to the run's. The replay never calls it; the test hook and tests do. */
  make(): Simulation;
  /** The run's own simulation, read only for its IDs and `dt`. */
  sim: Simulation;
  /** The run's own frames, frame 0 first: read, never changed. */
  frames: readonly ReplayFrame[];
  frameCount: number;
  resultFrame: number | null;
  marks: readonly ReplayMark[];
}

/** The frame shown, read as a simulation is, with only what the drawing reads. */
export type FrameView = Pick<Simulation, 'nodes' | 'members' | 'supportIds' | 'frameIndex' | 'position' | 'released'> & {
  readonly vehicles: Pick<Simulation['vehicles'][number], 'id' | 'wheels' | 'state'>[];
  member(id: string): Pick<ReturnType<Simulation['member']>, 'utilisation' | 'broken'>;
};

/** Each ID's place in a frame's arrays. Joint and member IDs can be the same, so each kind has its own map. */
const places = (ids: readonly string[]) => new Map(ids.map((id, i) => [id, i]));

function place(map: ReadonlyMap<string, number>, kind: string, id: string): number {
  const i = map.get(id);
  if (i === undefined) throw new Error(`Unknown ${kind} "${id}"`);
  return i;
}

/** A read-only view of whichever frame `shown` returns. */
function viewOf(run: Simulation, shown: () => ReplayFrame): FrameView {
  const { nodes, members, supportIds } = run;
  const vehicleIds = run.vehicles.map((v) => v.id);
  const nodeAt = places(nodes);
  const memberAt = places(members);
  const supportAt = places(supportIds);
  return {
    nodes,
    members,
    supportIds,
    get frameIndex() {
      return shown().index;
    },
    get vehicles() {
      return shown().vehicles.map((v, i) => ({ id: vehicleIds[i], wheels: v.wheels, state: v.state }));
    },
    position(id) {
      const i = place(nodeAt, 'node', id);
      const { joints } = shown();
      return { x: joints[2 * i], y: joints[2 * i + 1] };
    },
    member(id) {
      const i = place(memberAt, 'member', id);
      const f = shown();
      return { utilisation: f.utilisation[i], broken: f.broken[i] === 1 };
    },
    released(id) {
      const i = supportAt.get(id);
      return i !== undefined && shown().released[i] === 1;
    },
  };
}

export class ReplayPlayer {
  playing = false;
  speed = 1;
  /** The frame shown, read as a simulation is. */
  readonly sim: FrameView;
  private shown = 0;
  private pending = 0;
  private readonly markFrames: number[];

  constructor(readonly source: ReplaySource) {
    this.sim = viewOf(source.sim, () => this.current());
    this.markFrames = [...new Set(source.marks.map((m) => m.frame))].sort((a, b) => a - b);
  }

  /** The frame shown. */
  get frame(): number {
    return this.shown;
  }

  get lastFrame(): number {
    return Math.max(0, this.source.frameCount - 1);
  }

  /** The kept frame itself, not a copy. */
  current(): ReplayFrame {
    return this.source.frames[this.shown];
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
    this.shown = Math.min(this.lastFrame, Math.max(0, Math.round(frame)));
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
    const dt = this.source.sim.dt;
    let frames = 0;
    while (this.pending >= dt - 1e-12 && this.frame < this.lastFrame) {
      this.shown++;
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
