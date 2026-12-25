// What the scene shows behind the result panel (M13, AC-M13-13): the moment of failure, the frame a vehicle left the
// road, or the run's last frame. A fresh player goes straight to that frame, on the first call to `work` from the app's
// frame loop; until then, the scene shows the last frame. DOM-free.
import type { Design } from '../core/design';
import { ReplayPlayer } from '../replay/player';
import type { TestSession } from './test-session';
import { failureHighlight, type ReplayHighlight } from './replay-view';

export type ResultSceneKind = 'failure' | 'left-road' | 'end';

/** Rewatch starts this many frames (1.5 s) before the moment. */
const REWATCH_FRAMES = 90;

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

  /** Where Rewatch stops: the moment on show, or the run's last frame. Null until it has played. */
  private rewatchTo: number | null = null;

  /**
   * Rewatch (M23, AC-M23-47): from 1.5 s before the moment, at quarter speed, to it. Without `play` it shows the moment
   * itself, still (Reduce Motion).
   */
  rewatch(play: boolean): void {
    this.work();
    const p = (this.player ??= new ReplayPlayer(this.session.replaySource));
    const to = (this.rewatchTo = this.target ?? p.lastFrame);
    p.pause();
    p.seek(play ? to - REWATCH_FRAMES : to);
    if (play) p.slowMotion();
  }

  /** Move Rewatch on by this much real time; true while it plays. */
  advance(seconds: number): boolean {
    const p = this.player;
    if (!p?.playing) return false;
    p.advance(seconds);
    if (p.frame >= this.rewatchTo!) {
      p.pause();
      p.seek(this.rewatchTo!);
    }
    return true;
  }

  /** The moment again, still: every other step, and the result, show it. */
  moment(): void {
    this.work();
    if (this.rewatchTo === null) return;
    this.player!.pause();
    this.player!.seek(this.rewatchTo);
    this.rewatchTo = null;
    if (this.kind === 'end') this.player = null; // the run's own simulation is there already
  }

  get rewatching(): { frame: number; to: number; playing: boolean; speed: number } | null {
    const p = this.player;
    return p && this.rewatchTo !== null ? { frame: p.frame, to: this.rewatchTo, playing: p.playing, speed: p.speed } : null;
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
