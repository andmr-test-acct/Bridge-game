// One frame of a run, read from a simulation: what the replay shows (M7). DOM-free.
import type { EventMoment } from '../core/event-plan';
import type { Simulation } from '../physics/dynamic/simulation';
import type { Vec2, VehicleState } from '../physics/dynamic/vehicles';

export interface ReplayFrame {
  /** Frame k: the state after k calls to sim.step(). */
  index: number;
  /** Simulated time, k / 60 s. */
  time: number;
  /** x and y interleaved, in sim.nodes order (m). */
  joints: Float64Array;
  /** In sim.members order. */
  utilisation: Float64Array;
  /** In sim.members order: 1 pulled, -1 squeezed, 0 loose. */
  pull?: Int8Array;
  broken: Uint8Array;
  /** In sim.supportIds order. */
  released: Uint8Array;
  vehicles: { wheels: Vec2[]; state: VehicleState }[];
  /** In a run with events only: the ground (S3) and the monster (S5). */
  event?: EventMoment;
}

/** Simulated time of frame k. */
export const frameTime = (k: number): number => k / 60;

/** Reads the frame the simulation is on. */
export function frameOf(sim: Simulation): ReplayFrame {
  const nodes = sim.nodes;
  const joints = new Float64Array(2 * nodes.length);
  for (let i = 0; i < nodes.length; i++) {
    const p = sim.position(nodes[i]);
    joints[2 * i] = p.x;
    joints[2 * i + 1] = p.y;
  }
  const members = sim.members;
  const utilisation = new Float64Array(members.length);
  const pull = new Int8Array(members.length);
  const broken = new Uint8Array(members.length);
  for (let i = 0; i < members.length; i++) {
    const m = sim.member(members[i]);
    utilisation[i] = m.utilisation;
    pull[i] = Math.sign(m.force);
    broken[i] = m.broken ? 1 : 0;
  }
  const supports = sim.supportIds;
  const released = new Uint8Array(supports.length);
  for (let i = 0; i < supports.length; i++) released[i] = sim.released(supports[i]) ? 1 : 0;
  const event = sim.eventMoment;
  return {
    index: sim.frameIndex,
    time: frameTime(sim.frameIndex),
    joints,
    utilisation,
    pull,
    broken,
    released,
    vehicles: sim.vehicles.map((v) => ({ wheels: v.wheels.map((w) => ({ x: w.x, y: w.y })), state: v.state })),
    ...(event ? { event } : {}),
  };
}
