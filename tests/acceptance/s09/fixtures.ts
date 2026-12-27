// S9 PR A (rock fall): shared setup and the CONTRACT the build must provide, on top of S3's and S5's. Node and browser
// (the determinism spec bundles this file). Criteria: docs/acceptance/S9-rock-fall.md.
//
// src/core/event-plan.ts: EventKind adds 'rock'; a 'rock' plan needs a finite `aim`. EventCause.kind is 'rock' at every
//   strength (there is no 'meteor' kind).
// src/physics/events/rock.ts (DOM-free) exports:
//   ROCK_SECONDS, LANDINGS, METEOR_LANDS, SCATTER, ROCK { strong, severe, drop }, METEOR { mass, speed },
//   CONTACT { stiffness, rebound, grip }. ROCK is a plain (not frozen) object that launch() reads each time, so the guard
//   fixtures can try 3 kg and 30 kg.
//   launch(strength, aim, seed): Body[]     Body has at least { x, y (centre, m), vx, vy (m/s), mass (kg), r (radius, m) };
//                                           3 rocks in landing order, or 1 meteor at 'extreme'.
//   stepBodies(bodies, since, h, top): Push[]   `since` and `h` in seconds, `since` counted from the call; moves the
//                                           bodies in place. A rock's x doesn't change until it sets off.
//   top(x, below): { segment, u, y } | null     the highest unbroken piece at x no higher than `below`; `segment` is its
//                                           index in sim.members, `u` the share of the way from its end a to its end b.
//   Push = { segment, u, fx, fy } (kN, y up: a push downwards has fy < 0).
// src/physics/events/engine.ts: EventCommand adds { type: 'rocks'; strength; aim }. SimEvents adds
//   contact(t, h, top): Push[] (called by the simulation on every substep of a run with events) and
//   readonly bodies: readonly Body[] (empty unless a rock visit's bodies exist).
// src/replay/frame.ts: ReplayFrame.event.rocks?: { since, aim, meteor, bodies: { x, y, spin, hit }[] }; `hit` is seconds
//   since that body first touched a piece, null before (as the hook's, in the criteria's Conventions).
import type { Design } from '../../../src/core/design';
import type { EventStrength } from '../../../src/core/event-plan';
import type { LevelSpec } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { MATERIALS } from '../../../src/core/materials';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { createSimulation, levelRoad, type Simulation } from '../../../src/physics/dynamic/simulation';
import { createEvents, type EventCommand, type SimEvents } from '../../../src/physics/events/engine';
import { monsterSpot } from '../../../src/sandbox/monster-spot';
import { NEVER, SITE, starter } from '../s03/support';

export interface Body { x: number; y: number; vx: number; vy: number; mass: number; r: number }
export interface Push { segment: number; u: number; fx: number; fy: number }
export type Top = (x: number, below: number) => { segment: number; u: number; y: number } | null;
export type RockEvents = SimEvents & { contact(t: number, h: number, top: Top): Push[]; readonly bodies: readonly Body[] };
export interface RockFrame {
  since: number;
  aim: number;
  meteor: boolean;
  bodies: { x: number; y: number; spin: number; hit: number | null }[];
}
export interface Bridge { level: LevelSpec; design: Design }

export const rocksPlan = (strength: EventStrength, aim = 7, seed = 1, startFrame = 0) =>
  ({ version: 1 as const, kind: 'rock' as 'monster', strength, aim, startFrame, seed });
export const rocks = (strength: EventStrength, aim: number) => ({ type: 'rocks', strength, aim }) as unknown as EventCommand;

export const original = (): Bridge => ({ level: SITE, design: starter() });
export const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((raw) => loadLevel(raw));
export function reference(id: string): Bridge {
  const level = levels.find((l) => l.id === id)!;
  return { level, design: level.reference as Design };
}
export const spot = (level: LevelSpec, seed: number) => monsterSpot(levelRoad(level)!, seed);

/** Wraps events.contact, so a test can see every push the simulation is given (and the `top` it is asked with). */
export function watchContact(events: SimEvents, see: (pushes: Push[], t: number, top: Top) => Push[] | void) {
  const engine = events as unknown as RockEvents;
  if (typeof engine.contact !== 'function') throw new Error('SimEvents has no contact(t, h, top)');
  const contact = engine.contact.bind(engine);
  engine.contact = (t, h, top) => {
    const pushes = contact(t, h, top);
    return see(pushes, t, top) ?? pushes;
  };
}

/** The road still joins the banks: a chain of unbroken road pieces from one end to the other (by their built places). */
export function roadJoined(sim: Simulation, { level, design }: Bridge): boolean {
  const { start, end } = levelRoad(level)!;
  const builtX = new Map<string, number>([...level.anchors, ...(level.pierSlots ?? []), ...design.joints].map((n) => [n.id, n.x]));
  const deck = design.members.filter((m) => MATERIALS[m.material].deck && !sim.member(m.id).broken);
  const reach = new Set(deck.flatMap((m) => [m.a, m.b]).filter((id) => builtX.get(id)! <= start.x + 0.05));
  let n = -1;
  while (reach.size !== n) {
    n = reach.size;
    for (const m of deck) if (reach.has(m.a) || reach.has(m.b)) reach.add(m.a).add(m.b);
  }
  return [...reach].some((id) => builtX.get(id)! >= end.x - 0.05);
}

export type When = 'waiting' | 'midway' | 'off';
export const WHENS: readonly When[] = ['waiting', 'midway', 'off'];

/** The frame at which the first vehicle's front reaches the middle of the road. */
export function midwayFrame({ level, design }: Bridge): number {
  const { start, end } = levelRoad(level)!;
  const sim = createSimulation(level, design);
  let frame = 0;
  while (frame < 2400 && sim.vehicles[0].frontX < (start.x + end.x) / 2) {
    sim.step();
    frame++;
  }
  return frame;
}

/**
 * The criteria's fixture run: the spot and the plan's seed are both from `seed`, traffic loops, the call comes at frame 0
 * ('waiting'; 'off' has no vehicle) or when the first vehicle is half way ('midway'), and it runs 480 frames after it.
 */
export function drop(bridge: Bridge, strength: EventStrength, seed: number, when: When) {
  const aim = spot(bridge.level, seed);
  const events = createEvents(rocksPlan(strength, aim, seed, NEVER));
  events.traffic.repeat = true;
  let pushed = 0;
  watchContact(events, (p) => void (pushed += p.length));
  const sim = createSimulation(bridge.level, bridge.design, when === 'off' ? { events, vehicles: [] } : { events });
  if (when === 'midway') for (let i = midwayFrame(bridge); i > 0; i--) sim.step();
  events.command(rocks(strength, aim));
  for (let i = 0; i < 480; i++) sim.step();
  return { sim, events: events as unknown as RockEvents, pushed, aim, broken: sim.breaks.length, joined: roadJoined(sim, bridge) };
}
