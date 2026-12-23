// What the scene shows behind the result panel (M13, AC-M13-13): the moment of failure, the frame a vehicle left the
// road, or the run's last frame. A fresh player goes straight to that frame, on the first call to `work` from the app's
// frame loop; until then, the scene shows the last frame. DOM-free.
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

export class ResultScene {
  /** Null until `work` has run, and for 'end' (the run's own simulation is already on that frame). */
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

  /** Go to the frame. Returns true when this call did the job. */
  work(): boolean {
    const p = this.pending;
    if (!p || this.target === null) return false;
    p.seek(this.target);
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
