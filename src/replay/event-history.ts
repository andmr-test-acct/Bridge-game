// S3 stub (tests phase): just enough for the S3 acceptance tests to load and reach their assertions. The build replaces it.
import type { EventCause } from '../core/event-plan';
import type { Simulation } from '../physics/dynamic/simulation';
import type { ReplayFrame } from './frame';

export class EventHistory {
  readonly frames: ReplayFrame[] = [];
  readonly firstBreak: { frame: ReplayFrame; cause: EventCause } | null = null;

  constructor(private readonly sim: Simulation) {}

  capture(): void {
    void this.sim;
  }
}
