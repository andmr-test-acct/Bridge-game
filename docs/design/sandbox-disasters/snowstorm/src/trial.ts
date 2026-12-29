// Throwaway: how much piled snow (kN per metre of level span) does each bridge take before something breaks?
import { BUNDLED_LEVEL_JSON } from '/home/user/Bridge-game/src/levels';
import { WORLD_LEVEL_JSON } from '/home/user/Bridge-game/src/levels/world';
import { loadLevel } from '/home/user/Bridge-game/src/core/level-schema';
import { createSimulation } from '/home/user/Bridge-game/src/physics/dynamic/simulation';
import { createEvents } from '/home/user/Bridge-game/src/physics/events/engine';
import { READY } from '/home/user/Bridge-game/src/sandbox/starter';
import { choiceVehicles } from '/home/user/Bridge-game/src/core/vehicles';
import { MATERIALS } from '/home/user/Bridge-game/src/core/materials';

const MODE = process.env.MODE ?? 'all'; // all: every stiff piece catches snow; top: only what is open to the sky
export function run(level: any, design: any, w: number, traffic: boolean, ramp = 8, seconds = 12, slab = 0) {
  let sim: any;
  const members = design.members;
  const snow = {
    id: 'snow',
    forces(nodes: { id: string; x: number; y: number }[], t: number) {
      const q = w * Math.min(1, t / ramp);
      if (!q || !sim) return [];
      const left = Math.min(...level.anchors.map((a: any) => a.x));
      // the avalanche: a 4 m band of extra weight sliding left to right from 8.5 s, 6 m/s
      const front = left + (t - 8.5) * 6;
      const at = new Map(nodes.map((n) => [n.id, n]));
      const whole = members.filter((m: any) => m.material !== 'cable' && !sim.member(m.id).broken);
      const out: { node: string; fx: number; fy: number }[] = [];
      for (const m of whole) {
        const a = at.get(m.a)!, b = at.get(m.b)!;
        let span = Math.abs(b.x - a.x);
        if (MODE === 'top' && span > 0.05) {
          // share of this piece with nothing above it, sampled at 4 points
          let open = 0;
          for (let k = 0; k < 4; k++) {
            const u = (k + 0.5) / 4, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
            const above = whole.some((o: any) => {
              if (o === m) return false;
              const c = at.get(o.a)!, d = at.get(o.b)!;
              if (Math.abs(d.x - c.x) < 0.05) return false;
              const v = (x - c.x) / (d.x - c.x);
              return v >= 0 && v <= 1 && c.y + (d.y - c.y) * v > y + 0.01;
            });
            if (!above) open++;
          }
          span *= open / 4;
        }
        const mid = (a.x + b.x) / 2;
        const heavy = slab && t >= 8.5 && mid <= front && (process.env.STAY ? MATERIALS[m.material as keyof typeof MATERIALS].deck : mid > front - 4) ? slab : 0;
        const half = ((q + heavy) * span) / 2;
        if (half) out.push({ node: m.a, fx: 0, fy: -half }, { node: m.b, fx: 0, fy: -half });
      }
      return out;
    },
  };
  const events = createEvents({ version: 1, kind: 'quake', strength: 'severe', startFrame: Infinity, seed: 1 });
  events.traffic.repeat = true;
  sim = createSimulation({ ...level, vehicles: choiceVehicles('car') }, design, { events, modifiers: [snow], ...(traffic ? {} : { vehicles: [] }) });
  for (let f = 0; f < seconds * 60; f++) {
    sim.step();
    if (sim.breaks.length) return { frame: f, first: sim.breaks[0] };
  }
  return null;
}
/** The smallest load (to 0.1 kN/m) that breaks something, up to 60. */
export function limit(level: any, design: any, traffic: boolean) {
  if (!run(level, design, 60, traffic)) return Infinity;
  let lo = 0, hi = 60;
  while (hi - lo > 0.1) { const mid = (lo + hi) / 2; if (run(level, design, mid, traffic)) hi = mid; else lo = mid; }
  return Math.round(hi * 10) / 10;
}
const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((r) => loadLevel(r)) as any[];
export const bridges = [
  ...READY.map((r) => ({ name: `ready:${r.id}`, level: r.level, design: r.design })),
  ...levels.filter((l) => l.reference).map((l) => ({ name: `level:${l.id}`, level: l, design: l.reference })),
];
if (process.env.TABLE) console.log(`mode=${MODE}  break load in kN per metre of level span (car looping / empty)`);
if (process.env.TABLE) for (const b of bridges) console.log(b.name.padEnd(30), String(limit(b.level, b.design, true)).padStart(6), String(limit(b.level, b.design, false)).padStart(6));
