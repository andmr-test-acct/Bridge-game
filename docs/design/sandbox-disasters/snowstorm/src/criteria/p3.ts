import { all, go, SNOW } from './p1';
// limit: the largest pile (kN/m) with no break, as the run ends; and over 40 s
import { createSimulation } from './wt/src/physics/dynamic/simulation';
import { createEvents } from './wt/src/physics/events/engine';
import { choiceVehicles } from './wt/src/core/vehicles';
export function long(b: any, w: number, vehicle: any, secs = 40) {
  (SNOW as any).strong = w;
  const events = createEvents({ version: 1, kind: 'snow', strength: 'strong', startFrame: 0, seed: 1 } as any);
  events.traffic.repeat = true;
  const sim: any = createSimulation({ ...b.level, vehicles: choiceVehicles(vehicle ?? 'car') } as any, b.design, { events, ...(vehicle ? {} : { vehicles: [] }) });
  for (let f = 0; f < secs * 60; f++) { sim.step(); if (sim.breaks.length) return +(f / 60).toFixed(1); }
  return null;
}
export function lim(ok: (w: number) => boolean) { if (!ok(1e-6)) return 'breaks at 0'; let lo = 0, hi = 8; if (ok(hi)) return '>8'; while (hi - lo > 0.02) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; } return lo.toFixed(2); }
if (process.argv[1].endsWith('p3.ts')) for (const b of all) {
  const l = (v: any) => lim((w) => long(b, w, v) === null);
  const run = (v: string, t: boolean) => lim((w) => { (SNOW as any).strong = w; const o = go(b, ['strong'], t, v); return !o.broke; });
  console.log(b.name.padEnd(24), '40 s: car', l('car'), 'off', l(null), b.own !== 'car' ? `${b.own} ${l(b.own)}` : '', '| as run: car', run('car', true), b.own !== 'car' ? `${b.own} ${run(b.own, true)}` : '');
}
