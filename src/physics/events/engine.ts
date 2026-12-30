// Disasters in a run (S3): what the ground does at each moment, and the player's calls. A call waits for
// the start of the next 1/60 s frame and is recorded with that frame's number, so the same plan and calls always give
// the same run. DOM-free; the simulation only sees the SimEvents interface, and static analysis never sees events.
import type { EventCause, EventMoment, EventPlan, EventStrength } from '../../core/event-plan';
import { FRAME_SECONDS } from '../dynamic/simulation';
import { MONSTER_SECONDS, thumpLoads } from './monster';
import { launch, ROCK_SECONDS, stepBodies, type Body, type BodyLoad, type TopAt } from './rock';
import { quake, QUAKE_SECONDS, type Shake } from './quake';
import { TAKES, TORNADO, TORNADO_SECONDS } from './tornado';
import type { VehicleId } from '../../core/vehicles';
import { SNOW, SNOW_SECONDS, storm, type Snow } from './snow';

/** `aim`: the disaster's spot (m along x). */
export type EventCommand = { type: 'shake' | 'snow' | 'tornado'; strength: EventStrength } | { type: 'thump'; strength: EventStrength; aim: number } | { type: 'rocks'; strength: EventStrength; aim: number };

export interface SimEvents {
  /** The simulation is about to step this frame: start what is due. */
  beginFrame(frame: number): void;
  /** The ground's acceleration (m/s²) at time t (s); zero while it's still. */
  ground(t: number): { ax: number; ay: number };
  /** The pushes on the road at time t (s): where (m along x) and how hard (kN, y up). */
  push(t: number): { x: number; fy: number }[];
  /** Rock bodies and their pushes on the bridge during a substep. */
  readonly bodies: readonly Body[];
  contact(t: number, h: number, top: TopAt): BodyLoad[];
  /** The snow on the bridge at time t (s); null until the first snow call (S10). */
  snow(t: number): Snow | null;
  wind(t: number): { since: number; lift: number; takes: readonly VehicleId[] } | null;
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
/** What each call sets off. */
export const KINDS = { shake: 'quake', thump: 'monster', rocks: 'rock', snow: 'snow', tornado: 'tornado' } as const;

export function createEvents(plan: EventPlan): SimEvents {
  const queue: EventCommand[] = [];
  const commands: { frame: number; command: EventCommand }[] = [];
  // The latest call takes over from one still going, of any kind. Snow stays, under later calls too.
  let shake: Shake | null = null;
  let aim: number | null = null;
  let { kind, strength } = plan;
  let calls = 0;
  let bodies: Body[] = [];
  let start = 0;
  let started = false;
  // The latest storm, when it began and, once another disaster has stopped it, when that was.
  let snowfall: ReturnType<typeof storm> | null = null;
  let began = 0;
  let halted = Infinity;
  /** The heaviest storm's load so far. */
  let heaviest = 0;
  const snow =(t: number) => snowfall && snowfall(Math.min(t, halted) - began);

  /** A shake, a storm or, with a spot, a visit. */
  const begin = (s: EventStrength, frame: number, spot: number | null, disaster: EventPlan['kind']) => {
    const now = frame * FRAME_SECONDS;
    if (disaster === 'snow') {
      snowfall = storm(s, snow(now), heaviest);
      heaviest = Math.max(heaviest, SNOW[s]);
      began = now;
      halted = Infinity;
    } else halted = Math.min(halted, now);
    strength = s;
    aim = spot;
    kind = disaster;
    // Quakes and rock falls share the seed counter. Monster visits use no seeds.
    shake = kind === 'quake' ? quake(s, plan.seed + calls++) : null;
    bodies = kind === 'rock' ? launch(s, spot!, plan.seed + calls++) : [];
    start = now;
    started = true;
  };
  const shaking = (t: number) => shake !== null && t >= start && t - start < QUAKE_SECONDS;
  const visiting = (t: number) => kind === 'monster' && aim !== null && t >= start && t - start < MONSTER_SECONDS - EPS;
  const falling = (t: number) => bodies.length > 0 && t >= start && t - start < ROCK_SECONDS - EPS;
  const snowing = (t: number) => kind === 'snow' && snowfall !== null && t >= began && t - began < SNOW_SECONDS - EPS;
  const blowing = (t: number) => started && kind === 'tornado' && t >= start && t - start < TORNADO_SECONDS - EPS;
  const acting = (t: number) => shaking(t) || visiting(t) || falling(t) || snowing(t) || blowing(t);

  const ground = (t: number) => (shaking(t) ? shake!.ground(t - start) : STILL);

  return {
    beginFrame(frame) {
      if (frame === plan.startFrame) begin(plan.strength, frame, plan.aim ?? null, plan.kind);
      for (const command of queue.splice(0)) {
        commands.push({ frame, command });
        begin(command.strength, frame, 'aim' in command ? command.aim : null, KINDS[command.type]);
      }
    },
    ground,
    get bodies() { return bodies; },
    contact: (t, h, top) => falling(t) ? stepBodies(bodies, t - start, h, top) : [],
    snow,
    wind: (t) => blowing(t) ? { since: t - start, lift: TORNADO[strength], takes: TAKES[strength] } : null,
    push: (t) => (visiting(t) ? thumpLoads(strength, aim!, t - start) : []),
    moment: (t) => {
      const { ax, ay } = ground(t);
      return {
        offset: shaking(t) ? shake!.offset(t - start) : { x: 0, y: 0 },
        acceleration: { x: ax, y: ay },
        acting: acting(t),
        ...(falling(t) ? { rocks: { since: t - start, aim: aim!, meteor: strength === 'extreme', bodies: bodies.map((b) => ({ x: b.x, y: b.y, spin: b.spin, hit: b.hit < 0 ? null : t - start - b.hit })) } } : {}),
        ...(visiting(t) ? { monster: { since: t - start, aim: aim!, look: strength === 'extreme' ? 'rift' : 'rumble' } } : {}),
        ...(snowfall ? { snow: { since: snowing(t) ? t - began : null, ...snow(t)! } } : {}),
      };
    },
    cause: (t) => ({ kind, strength, acting: acting(t), ...(shake || aim !== null || snowfall || (kind === 'tornado' && started) ? {} : { before: true as const }) }),
    command: (command) => void queue.push(command),
    commands,
    traffic: { repeat: false },
  };
}
