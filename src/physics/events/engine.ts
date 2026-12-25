// S3 stub (tests phase): just enough for the S3 acceptance tests to load and reach their assertions. The build replaces it.
import type { EventCause, EventPlan, EventStrength } from '../../core/event-plan';

export interface EventCommand {
  type: 'shake';
  strength: EventStrength;
}

export interface SimEvents {
  beginFrame(frame: number): void;
  ground(t: number): { ax: number; ay: number };
  cause(t: number): EventCause;
  command(command: EventCommand): void;
  readonly commands: readonly { frame: number; command: EventCommand }[];
  traffic: { repeat: boolean };
}

export function createEvents(plan: EventPlan): SimEvents {
  return {
    beginFrame: () => {},
    ground: () => ({ ax: 0, ay: 0 }),
    cause: () => ({ kind: plan.kind, strength: plan.strength, acting: false }),
    command: () => {},
    commands: [],
    traffic: { repeat: false },
  };
}
