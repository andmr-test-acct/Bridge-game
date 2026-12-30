// The cases of tests/fixtures/determinism/hashes-tornado.json (AC-S17-02) and their fingerprint. Only src code and JSON are
// imported, so tests/determinism/determinism-tornado.spec.ts can bundle this file for a browser.
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { choiceVehicles, VEHICLES, type VehicleChoice } from '../../../src/core/vehicles';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents, type EventCommand } from '../../../src/physics/events/engine';
import { READY } from '../../../src/sandbox/starter';
import { STARTER } from '../../../src/sandbox/starter-bridge';

export interface TornadoCase {
  name: string;
  level: LevelSpec;
  design: Design;
  /** null: traffic off. */
  vehicle: VehicleChoice | null;
  frames: number;
  /** Each call, at the start of which frame. */
  calls: { frame: number; type: 'snow' | 'tornado'; strength: 'strong' | 'severe' | 'extreme' }[];
}

export function tornadoCases(): TornadoCase[] {
  const solution = (id: string) => {
    const level = loadLevel([...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].find((raw) => (raw as { id?: string }).id === id)!);
    return { level, design: level.reference as Design };
  };
  const towers = READY.find((b) => b.name === 'Two towers')!;
  const starter = { level: STARTER.level, design: STARTER.design };
  const tornado = (frame: number, strength: TornadoCase['calls'][number]['strength']) => ({ frame, type: 'tornado' as const, strength });
  return [
    { name: 'starter/strong', ...starter, vehicle: 'car', frames: 600, calls: [tornado(0, 'strong')] },
    { name: 'starter/severe', ...starter, vehicle: 'car', frames: 600, calls: [tornado(0, 'severe')] },
    { name: 'two-towers/severe/traffic-off', level: towers.level, design: towers.design, vehicle: null, frames: 600, calls: [tornado(0, 'severe')] },
    { name: 'heavy-river/extreme', ...solution('heavy-river'), vehicle: 'car', frames: 600, calls: [tornado(0, 'extreme')] },
    { name: 'railway-truss/severe/truck-convoy', ...solution('railway-truss'), vehicle: 'truck-convoy', frames: 600, calls: [tornado(0, 'severe')] },
    { name: 'starter/strong-snow-then-severe', ...starter, vehicle: 'car', frames: 1080, calls: [{ frame: 0, type: 'snow', strength: 'strong' }, tornado(540, 'severe')] },
  ];
}

export function simulate(c: TornadoCase) {
  const events = createEvents({ version: 1, kind: 'quake', strength: 'strong', startFrame: 1e9, seed: 1 });
  events.traffic.repeat = true;
  const vehicles = c.vehicle ? choiceVehicles(c.vehicle).map((id) => ({ vehicle: VEHICLES[id] })) : [];
  const sim = createSimulation(c.level, c.design, { events, vehicles });
  const step = () => {
    for (const call of c.calls) if (call.frame === sim.frameIndex) events.command({ type: call.type, strength: call.strength } as unknown as EventCommand);
    sim.step();
  };
  return { events, sim, step };
}

/** As S3's fingerprint: every frame's node and wheel positions, hashed, with a checkpoint each second. */
export function fingerprint(c: TornadoCase): { frames: number; checkpoints: string[] } {
  const { sim, step } = simulate(c);
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ 0x5bd1e995;
  const hex = () => (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
  const checkpoints: string[] = [];
  for (let frame = 1; frame <= c.frames; frame++) {
    step();
    const values: number[] = [];
    for (const id of sim.nodes) values.push(sim.position(id).x, sim.position(id).y);
    for (const v of sim.vehicles) for (const w of v.wheels) values.push(w.x, w.y);
    for (const byte of new Uint8Array(new Float64Array(values).buffer)) {
      a = Math.imul(a ^ byte, 0x01000193);
      b = Math.imul(b ^ byte, 0x01000193) ^ (b >>> 15);
    }
    if (frame % 60 === 0) checkpoints.push(hex());
  }
  return { frames: c.frames, checkpoints };
}

export const fingerprintAll = (cases: readonly TornadoCase[]) => Object.fromEntries(cases.map((c) => [c.name, fingerprint(c)]));
