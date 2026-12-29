// The cases of tests/fixtures/determinism/hashes-snow.json (AC-S10-02) and their fingerprint. Only src code and JSON are
// imported, so tests/determinism/determinism-snow.spec.ts can bundle this file for a browser.
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents, type EventCommand } from '../../../src/physics/events/engine';
import { STARTER } from '../../../src/sandbox/starter-bridge';

export interface SnowCase {
  name: string;
  level: LevelSpec;
  design: Design;
  traffic: boolean;
  frames: number;
  /** Each call, at the start of which frame. */
  calls: { frame: number; type: 'snow' | 'shake'; strength: 'strong' | 'severe' | 'extreme' }[];
}

export function snowCases(): SnowCase[] {
  const marsh = loadLevel(BUNDLED_LEVEL_JSON.find((raw) => (raw as { id?: string }).id === 'marsh')!);
  const starter = { level: STARTER.level, design: STARTER.design };
  const strong = { level: marsh, design: marsh.reference as Design };
  const snow = (frame: number, strength: SnowCase['calls'][number]['strength']) => ({ frame, type: 'snow' as const, strength });
  return [
    { name: 'starter/strong', ...starter, traffic: true, frames: 600, calls: [snow(0, 'strong')] },
    { name: 'starter/severe', ...starter, traffic: true, frames: 600, calls: [snow(0, 'severe')] },
    { name: 'marsh/extreme', ...strong, traffic: true, frames: 600, calls: [snow(0, 'extreme')] },
    { name: 'marsh/severe-then-extreme/traffic-off', ...strong, traffic: false, frames: 1080, calls: [snow(0, 'severe'), snow(540, 'extreme')] },
    { name: 'starter/strong-then-quake', ...starter, traffic: true, frames: 1080, calls: [snow(0, 'strong'), { frame: 540, type: 'shake', strength: 'strong' }] },
  ];
}

export function simulate(c: SnowCase) {
  const events = createEvents({ version: 1, kind: 'quake', strength: 'strong', startFrame: 1e9, seed: 1 });
  events.traffic.repeat = true;
  const sim = createSimulation(c.level, c.design, { events, ...(c.traffic ? {} : { vehicles: [] }) });
  const step = () => {
    for (const call of c.calls) if (call.frame === sim.frameIndex) events.command({ type: call.type, strength: call.strength } as unknown as EventCommand);
    sim.step();
  };
  return { events, sim, step };
}

/** As S3's fingerprint: every frame's node and wheel positions, hashed, with a checkpoint each second. */
export function fingerprint(c: SnowCase): { frames: number; checkpoints: string[] } {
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

export const fingerprintAll = (cases: readonly SnowCase[]) => Object.fromEntries(cases.map((c) => [c.name, fingerprint(c)]));
