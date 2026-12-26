// Disasters in a run (S3): what the ground does at each moment, and the player's calls. A call waits for
// the start of the next 1/60 s frame and is recorded with that frame's number, so the same plan and calls always give
// the same run. DOM-free; the simulation only sees the SimEvents interface, and static analysis never sees events.
import type { EventCause, EventMoment, EventPlan, EventStrength } from '../../core/event-plan';
import { FRAME_SECONDS } from '../dynamic/simulation';
import { MONSTER_SECONDS, thumpLoads } from './monster';
import { quake, QUAKE_SECONDS, type Shake } from './quake';

/** `aim`: the monster's spot (m along x). */
export type EventCommand = { type: 'shake'; strength: EventStrength } | { type: 'thump'; strength: EventStrength; aim: number };

export interface SimEvents {
  /** The simulation is about to step this frame: start what is due. */
  beginFrame(frame: number): void;
  /** The ground's acceleration (m/s²) at time t (s); zero while it's still. */
  ground(t: number): { ax: number; ay: number };
  /** The pushes on the road at time t (s): where (m along x) and how hard (kN, y up). */
  push(t: number): { x: number; fy: number }[];
  /** What a replay's frame records of the ground, and of the monster, at time t. */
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
/** So that a visit ends on its own frame, whatever the rounding of its start. */
const EPS = 1e-9;

export function createEvents(plan: EventPlan): SimEvents {
  const queue: EventCommand[] = [];
  const commands: { frame: number; command: EventCommand }[] = [];
  // The latest call takes over from one still going, of either kind: a shake, or a visit to the monster's spot.
  let shake: Shake | null = null;
  let aim: number | null = null;
  let { kind, strength } = plan;
  let shakes = 0;
  let start = 0;

  /** A shake or, with a spot, a visit. */
  const begin = (s: EventStrength, frame: number, spot: number | null) => {
    strength = s;
    aim = spot;
    kind = spot === null ? 'quake' : 'monster';
    // Each shake of a run is different, and the first is the plan's seed, whoever starts it. Visits use no seeds.
    shake = spot === null ? quake(s, plan.seed + shakes++) : null;
    start = frame * FRAME_SECONDS;
  };
  const shaking = (t: number) => shake !== null && t >= start && t - start < QUAKE_SECONDS;
  const visiting = (t: number) => aim !== null && t >= start && t - start < MONSTER_SECONDS - EPS;
  const acting = (t: number) => shaking(t) || visiting(t);

  const ground = (t: number) => (shaking(t) ? shake!.ground(t - start) : STILL);

  return {
    beginFrame(frame) {
      if (frame === plan.startFrame) begin(plan.strength, frame, plan.kind === 'monster' ? plan.aim! : null);
      for (const command of queue.splice(0)) {
        commands.push({ frame, command });
        begin(command.strength, frame, command.type === 'thump' ? command.aim : null);
      }
    },
    ground,
    push: (t) => (visiting(t) ? thumpLoads(strength, aim!, t - start) : []),
    moment: (t) => {
      const { ax, ay } = ground(t);
      return {
        offset: shaking(t) ? shake!.offset(t - start) : { x: 0, y: 0 },
        acceleration: { x: ax, y: ay },
        acting: acting(t),
        ...(visiting(t) ? { monster: { since: t - start, aim: aim!, look: strength === 'extreme' ? 'rift' : 'rumble' } } : {}),
      };
    },
    cause: (t) => ({ kind, strength, acting: acting(t), ...(shake || aim !== null ? {} : { before: true as const }) }),
    command: (command) => void queue.push(command),
    commands,
    traffic: { repeat: false },
  };
}
