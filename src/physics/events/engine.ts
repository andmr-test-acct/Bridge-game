// Disasters in a run (S3): what the ground does at each moment, and the player's presses of Shake it. A press waits for
// the start of the next 1/60 s frame and is recorded with that frame's number, so the same plan and presses always give
// the same run. DOM-free; the simulation only sees the SimEvents interface, and static analysis never sees events.
import type { EventCause, EventMoment, EventPlan, EventStrength } from '../../core/event-plan';
import { FRAME_SECONDS } from '../dynamic/simulation';
import { quake, QUAKE_SECONDS, type Shake } from './quake';

export interface EventCommand {
  type: 'shake';
  strength: EventStrength;
}

export interface SimEvents {
  /** The simulation is about to step this frame: start what is due. */
  beginFrame(frame: number): void;
  /** The ground's acceleration (m/s²) at time t (s); zero while it's still. */
  ground(t: number): { ax: number; ay: number };
  /** What a replay's frame records of the ground at time t. */
  moment(t: number): EventMoment;
  /** What to record on a failure or a result at time t. */
  cause(t: number): EventCause;
  /** Asks for something to happen at the start of the next frame. */
  command(command: EventCommand): void;
  /** The commands applied so far, each with the frame it took effect at. */
  readonly commands: readonly { frame: number; command: EventCommand }[];
  /** With `repeat`, the same vehicles set off again once all have crossed, and the run has no outcome. */
  traffic: { repeat: boolean };
}

const STILL = { ax: 0, ay: 0 };

export function createEvents(plan: EventPlan): SimEvents {
  const queue: EventCommand[] = [];
  const commands: { frame: number; command: EventCommand }[] = [];
  /** The latest shake: it takes over from one still going. */
  let shake: Shake | null = null;
  let { strength } = plan;
  let shakes = 0;
  let start = 0;

  const begin = (s: EventStrength, frame: number) => {
    strength = s;
    // Each shake of a run is different, and the first is the plan's seed, whoever starts it.
    shake = quake(s, plan.seed + shakes++);
    start = frame * FRAME_SECONDS;
  };
  const acting = (t: number) => shake !== null && t >= start && t - start < QUAKE_SECONDS;

  const ground = (t: number) => (acting(t) ? shake!.ground(t - start) : STILL);

  return {
    beginFrame(frame) {
      if (frame === plan.startFrame) begin(plan.strength, frame);
      for (const command of queue.splice(0)) {
        commands.push({ frame, command });
        begin(command.strength, frame);
      }
    },
    ground,
    moment: (t) => {
      const { ax, ay } = ground(t);
      return { offset: acting(t) ? shake!.offset(t - start) : { x: 0, y: 0 }, acceleration: { x: ax, y: ay }, acting: acting(t) };
    },
    cause: (t) => ({ kind: plan.kind, strength, acting: acting(t), ...(shake ? {} : { before: true as const }) }),
    command: (command) => void queue.push(command),
    commands,
    traffic: { repeat: false },
  };
}
