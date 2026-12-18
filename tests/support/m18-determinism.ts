// M18a2: the determinism fingerprint (AC-M18-10) for levels that aren't in LEVELS, i.e. the second pack's. tests/support/determinism.ts
// finds a case's level in LEVELS (the main ten), so the world's runs use this copy of its hashing, which takes the level itself.
// It must stay bit for bit the same hash: a guard test (stone-determinism.test.ts) hashes a main level's reference with it and
// compares with the main fingerprint in tests/fixtures/determinism/hashes.json. Imports only src code (no node: modules), so
// the browser half (tests/m18-updates/determinism/determinism-world.spec.ts) can bundle it.
import type { Design } from '../../src/core/design';
import type { LevelSpec } from '../../src/core/level';
import { createSimulation } from '../../src/physics/dynamic/simulation';

export const MAX_FRAMES = 900;
export const CHECKPOINT = 60;

export interface RunHashes {
  frames: number;
  checkpoints: string[];
}

class Fnv {
  private a = 0x811c9dc5;
  private b = 0x01000193 ^ 0x5bd1e995;
  add(bytes: Uint8Array): void {
    let a = this.a;
    let b = this.b;
    for (let i = 0; i < bytes.length; i++) {
      a = Math.imul(a ^ bytes[i], 0x01000193);
      b = Math.imul(b ^ bytes[i], 0x01000193) ^ (b >>> 15);
    }
    this.a = a;
    this.b = b;
  }
  hex(): string {
    return (this.a >>> 0).toString(16).padStart(8, '0') + (this.b >>> 0).toString(16).padStart(8, '0');
  }
}

/** Run one design on one level and fingerprint it, as determinism.ts does for a case. */
export function hashRunOn(level: LevelSpec, design: Design): RunHashes {
  const sim = createSimulation(level, design);
  const fnv = new Fnv();
  const checkpoints: string[] = [];
  let frames = 0;
  while (frames < MAX_FRAMES && !sim.outcome) {
    sim.step();
    frames++;
    const values: number[] = [];
    for (const id of sim.nodes) {
      const p = sim.position(id);
      values.push(p.x, p.y);
    }
    for (const v of sim.vehicles) for (const w of v.wheels) values.push(w.x, w.y);
    fnv.add(new Uint8Array(new Float64Array(values).buffer));
    if (frames % CHECKPOINT === 0) checkpoints.push(fnv.hex());
  }
  checkpoints.push(fnv.hex());
  return { frames, checkpoints };
}

export interface WorldCase {
  /** e.g. "stone-arch/reference" or "wrong/stone-arch". */
  name: string;
  level: LevelSpec;
  design: Design;
}

export function hashCases(cases: readonly WorldCase[]): Record<string, RunHashes> {
  return Object.fromEntries(cases.map((c) => [c.name, hashRunOn(c.level, c.design)]));
}
