import { DESIGNS } from './lab';
import { createSimulation } from './src/physics/dynamic/simulation';
import { makeShake } from './src/physics/loads/shake';
// A fingerprint of every joint's and wheel's position on every frame, bit for bit.
export function hashes(): Record<string, string> {
  const out: Record<string, string> = {};
  const buf = new Float64Array(1);
  const words = new Uint32Array(buf.buffer);
  for (const { l, d, key } of DESIGNS) for (const strength of key.includes('railway') ? [0.4] : [0.2, 0.8]) for (const seed of [1, 2]) {
    const sim = createSimulation(l, d, { shake: makeShake({ strength, seed }) });
    let a = 0x811c9dc5;
    let b = 0x1234567;
    const add = (x: number) => {
      buf[0] = x;
      for (const w of words) {
        a = Math.imul(a ^ w, 0x01000193) >>> 0;
        b = (Math.imul(b ^ w, 0x85ebca6b) + 0x9e3779b9) >>> 0;
      }
    };
    while (!sim.outcome) {
      sim.step();
      for (const n of sim.nodes) { const p = sim.position(n); add(p.x); add(p.y); }
      for (const v of sim.vehicles) for (const w of v.wheels) { add(w.x); add(w.y); }
    }
    out[`${key} ${strength} s${seed}`] = `${sim.outcome.outcome} ${sim.time.toFixed(2)} ${a.toString(16)}${b.toString(16)}`;
  }
  return out;
}
(globalThis as { __hashes?: () => string }).__hashes = () => JSON.stringify(hashes());
