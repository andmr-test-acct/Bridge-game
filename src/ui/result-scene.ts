// What the scene shows behind the result panel (M13, AC-M13-13): the moment of failure, the frame a vehicle left the
// road, or the run's last frame. A fresh player steps to that frame in small slices, so no one frame of the page waits
// for it; until it gets there, the scene shows the last frame. DOM-free.
import type { Design } from '../core/design';
import { ReplayPlayer } from '../replay/player';
import type { TestSession } from './test-session';
import { failureHighlight, type ReplayHighlight } from './replay-view';

export type ResultSceneKind = 'failure' | 'left-road' | 'end';

export interface ResultSceneInfo {
  kind: ResultSceneKind;
  frame: number;
  highlight: ReplayHighlight | null;
}

/** The longest one call to `work` may take, in milliseconds. */
const SLICE_MS = 8;

export class ResultScene {
  /** Null while the player is still stepping, and for 'end' (the run's own simulation is already on that frame). */
  player: ReplayPlayer | null = null;
  highlight: ReplayHighlight | null = null;
  private target: number | null = null;
  private kind: ResultSceneKind = 'end';
  private pending: ReplayPlayer | null = null;
  private pendingKind: ResultSceneKind = 'end';

  constructor(
    private readonly session: TestSession,
    private readonly design: Design,
  ) {
    const source = session.replaySource;
    const probe = new ReplayPlayer(source);
    const failureFrame = probe.failureFrame;
    const left = session.sim.result().leftRoad;
    if (failureFrame !== null) {
      this.target = failureFrame;
      this.pendingKind = 'failure';
    } else if (left) {
      this.target = Math.round(left.time * 60);
      this.pendingKind = 'left-road';
    }
    if (this.target !== null) this.pending = probe;
  }

  /** True once the scene shows its frame. */
  get ready(): boolean {
    return this.pending === null;
  }

  /** Step towards the frame for up to a few milliseconds. Returns true when this call finished the job. */
  work(): boolean {
    const p = this.pending;
    if (!p || this.target === null) return false;
    const last = Math.min(this.target, p.lastFrame);
    const t0 = performance.now();
    while (p.frame < last && performance.now() - t0 < SLICE_MS) {
      const stop = Math.min(last, p.frame + 30);
      p.seek(stop);
    }
    if (p.frame < last) return false;
    this.pending = null;
    this.kind = this.pendingKind;
    this.player = p;
    this.highlight = this.kind === 'failure' ? failureHighlight(p, this.design) : null;
    return true;
  }

  info(): ResultSceneInfo {
    const p = this.player;
    if (p) return { kind: this.kind, frame: p.frame, highlight: this.highlight ? structuredClone(this.highlight) : null };
    return { kind: 'end', frame: this.session.sim.frameIndex, highlight: null };
  }
}
