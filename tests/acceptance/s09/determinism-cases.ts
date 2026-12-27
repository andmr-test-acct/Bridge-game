// The cases of tests/fixtures/determinism/hashes-rocks.json (AC-S9-02) and their fingerprint. Only src code and JSON are
// imported, so the determinism spec can bundle this file for a browser.
import type { Design } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import starter from '../../fixtures/sandbox/starter-bridge.json';

export const ROCK_FRAMES = 600;
export interface RockCase {
  name: string;
  level: LevelSpec;
  design: Design;
  strength: 'strong' | 'severe' | 'extreme';
  aim: number;
  traffic: boolean;
}

/** The starter at seed 1 (7 m) at each strength; Railway truss and Heavy river (traffic off) at Extreme, seed 1. */
export function rockCases(): RockCase[] {
  const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((raw) => loadLevel(raw));
  const level = (id: string) => levels.find((l) => l.id === id)!;
  const at = (name: string, l: LevelSpec, design: unknown, strength: RockCase['strength'], aim: number, traffic = true): RockCase =>
    ({ name, level: l, design: design as Design, strength, aim, traffic });
  return [
    ...(['strong', 'severe', 'extreme'] as const).map((s) => at(`starter/${s}`, DEFAULT_LEVEL, starter.design, s, 7)),
    at('railway-truss/extreme', level('railway-truss'), level('railway-truss').reference, 'extreme', 14),
    at('heavy-river/extreme/traffic-off', level('heavy-river'), level('heavy-river').reference, 'extreme', 11.5, false),
  ];
}

export function simulate(c: RockCase) {
  const plan = { version: 1 as const, kind: 'rock' as 'monster', strength: c.strength, aim: c.aim, startFrame: 0, seed: 1 };
  const events = createEvents(plan);
  return { events, sim: createSimulation(c.level, c.design, { events, ...(c.traffic ? {} : { vehicles: [] }) }) };
}

/** As S3's fingerprint: every frame's node and wheel positions, hashed, with a checkpoint each second. */
export function fingerprint(c: RockCase): { frames: number; checkpoints: string[] } {
  const { sim } = simulate(c);
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ 0x5bd1e995;
  const hex = () => (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
  const checkpoints: string[] = [];
  for (let frame = 1; frame <= ROCK_FRAMES; frame++) {
    sim.step();
    const values: number[] = [];
    for (const id of sim.nodes) values.push(sim.position(id).x, sim.position(id).y);
    for (const v of sim.vehicles) for (const w of v.wheels) values.push(w.x, w.y);
    for (const byte of new Uint8Array(new Float64Array(values).buffer)) {
      a = Math.imul(a ^ byte, 0x01000193);
      b = Math.imul(b ^ byte, 0x01000193) ^ (b >>> 15);
    }
    if (frame % 60 === 0) checkpoints.push(hex());
  }
  return { frames: ROCK_FRAMES, checkpoints };
}

export const fingerprintAll = (cases: readonly RockCase[]) => Object.fromEntries(cases.map((c) => [c.name, fingerprint(c)]));
