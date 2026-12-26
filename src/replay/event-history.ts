// The frames kept from a run with events (S3, AC-S3-08), which can go on for as long as you like: the last 20 s, and before them the
// first break's frame, whatever its age, so the disaster moment is never lost. DOM-free.
import type { EventCause } from '../core/event-plan';
import type { Simulation } from '../physics/dynamic/simulation';
import { frameOf, type ReplayFrame } from './frame';

/** 20 s. */
const KEPT_FRAMES = 1200;

export class EventHistory {
  /** Oldest first. A frame's own `index` says which it is: once old ones have gone, its place here doesn't. */
  readonly frames: ReplayFrame[];
  /** The frame whose step contained the first break, and its cause. */
  firstBreak: { frame: ReplayFrame; cause: EventCause } | null = null;

  constructor(private readonly sim: Simulation) {
    this.frames = [frameOf(sim)];
  }

  /** Call after every sim.step(). */
  capture(): void {
    const { sim, frames } = this;
    const frame = frameOf(sim);
    frames.push(frame);
    if (!this.firstBreak && sim.breaks.length) {
      const cause = sim.result().failure?.event;
      if (cause) this.firstBreak = { frame, cause };
    }
    const pinned = this.firstBreak?.frame === frames[0] ? 1 : 0;
    if (frames.length - pinned > KEPT_FRAMES) frames.splice(pinned, 1);
  }
}
