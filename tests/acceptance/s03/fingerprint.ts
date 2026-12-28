// Fingerprint of a run with events (AC-S3-03): every frame's node and wheel positions, hashed. Imports only src code, so
// the browser spec can bundle it.
import type { Design } from '../../../src/core/design';
import type { EventPlan } from '../../../src/core/event-plan';
import type { LevelSpec } from '../../../src/core/level';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';

export const EVENT_FRAMES = 600;
const CHECKPOINT = 60;

export interface EventCase {
  name: string;
  level: LevelSpec;
  design: Design;
  plan: EventPlan;
}

export function fingerprint(c: EventCase): { frames: number; checkpoints: string[] } {
  const sim = createSimulation(c.level, c.design, { events: createEvents(c.plan) });
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ 0x5bd1e995;
  const hex = () => (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
  const checkpoints: string[] = [];
  for (let frame = 1; frame <= EVENT_FRAMES; frame++) {
    sim.step();
    const values: number[] = [];
    for (const id of sim.nodes) values.push(sim.position(id).x, sim.position(id).y);
    for (const v of sim.vehicles) for (const w of v.wheels) values.push(w.x, w.y);
    for (const byte of new Uint8Array(new Float64Array(values).buffer)) {
      a = Math.imul(a ^ byte, 0x01000193);
      b = Math.imul(b ^ byte, 0x01000193) ^ (b >>> 15);
    }
    if (frame % CHECKPOINT === 0) checkpoints.push(hex());
  }
  return { frames: EVENT_FRAMES, checkpoints };
}

export const fingerprintAll = (cases: readonly EventCase[]) => Object.fromEntries(cases.map((c) => [c.name, fingerprint(c)]));
