// Scratch: gusts as a LoadModifier: up and down on the road, and drag along the river view on every member's height.
import type { Design } from './src/core/design';
import { anchorsWithPiers, type LoadedLevel } from './src/core/level';
import { MATERIALS } from './src/core/materials';
import { hypot } from './src/core/trig';
import type { LoadModifier } from './src/physics/loads/modifiers';
import { makeShake } from './src/physics/loads/shake';
/** speed (m/s) -> pressure q = 0.5 x 1.25 x v2 (kPa); deck 4 m wide with a lift factor of 0.4; members 0.2 m deep (cable 0.05 m), drag factor 1.2. */
export const pressure = (v: number) => (0.5 * 1.25 * v * v) / 1000;
export function wind(l: LoadedLevel, d: Design, v: number, o: { seed?: number; hz?: number; lift?: number; drag?: number } = {}): LoadModifier {
  const q = pressure(v), gust = makeShake({ strength: 1 / 9.81, seed: o.seed ?? 1, hz: o.hz ?? 0.5, vertical: 1, start: 0.2, build: 1 });
  const pos = new Map([...anchorsWithPiers(l, d.piers), ...d.joints].map((p) => [p.id, p]));
  const lift = new Map<string, number>(), drag = new Map<string, number>();
  const add = (m: Map<string, number>, id: string, x: number) => m.set(id, (m.get(id) ?? 0) + x);
  for (const m of d.members) {
    const a = pos.get(m.a)!, b = pos.get(m.b)!, len = hypot(a.x - b.x, a.y - b.y);
    if (MATERIALS[m.material].deck) for (const e of [m.a, m.b]) add(lift, e, (q * 0.4 * 4 * (o.lift ?? 1) * len) / 2);
    for (const e of [m.a, m.b]) add(drag, e, (q * 1.2 * (m.material === 'cable' ? 0.05 : 0.2) * (o.drag ?? 1) * Math.abs(a.y - b.y)) / 2);
  }
  const ids = [...pos.keys()];
  return { id: 'wind', forces: (_n, t) => { const g = gust.at(t); const steady = Math.min(1, t); return ids.map((node) => ({ node, fx: (drag.get(node) ?? 0) * (0.6 * steady + 0.4 * g.x), fy: (lift.get(node) ?? 0) * g.y })); } };
}
