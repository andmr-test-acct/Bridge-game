// Guard (b) of docs/ideas/same-physics-spec.md: the same simulation gives the same bits in Node and in every browser.
// A run's fingerprint: every frame's node positions and wheel positions (Float64 bytes), hashed with FNV-1a in two
// 32-bit lanes (Math.imul is exact everywhere), with a checkpoint every CHECKPOINT frames so a difference can be found.
// This file is bundled for the browser test, so it imports only src code (no node: modules).
import type { Design } from '../../src/core/design';
import { LEVELS } from '../../src/levels';
import { createSimulation } from '../../src/physics/dynamic/simulation';

/** At most this many frames per run (15 s); a run stops earlier at its outcome. */
export const MAX_FRAMES = 900;
export const CHECKPOINT = 60;

export interface RunHashes {
  frames: number;
  /** Hex hash of all frames up to each checkpoint, and of the whole run last. */
  checkpoints: string[];
}

export interface DeterminismCase {
  /** e.g. "l01/reference" or "wrong/heavy-river". */
  name: string;
  level: string;
  design: Design;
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

/** Run one case and fingerprint it. */
export function hashRun(c: DeterminismCase): RunHashes {
  const level = LEVELS.find((l) => l.id === c.level);
  if (!level) throw new Error(`no level ${c.level}`);
  const sim = createSimulation(level, c.design);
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

export function hashAll(cases: readonly DeterminismCase[]): Record<string, RunHashes> {
  return Object.fromEntries(cases.map((c) => [c.name, hashRun(c)]));
}
