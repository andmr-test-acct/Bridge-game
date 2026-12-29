import { BUNDLED_LEVEL_JSON } from './wt/src/levels';
import { WORLD_LEVEL_JSON } from './wt/src/levels/world';
import { loadLevel } from './wt/src/core/level-schema';
import { READY } from './wt/src/sandbox/starter';
import { vehicleChoiceOf } from './wt/src/core/vehicles';
import { DisasterRun } from './wt/src/ui/sandbox/disaster-run';
import { SNOW, SLIDE } from './wt/src/physics/events/snow';
export { SNOW, SLIDE };
const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map((r) => loadLevel(r)) as any[];
export const all: any[] = [
  ...READY.map((r) => ({ name: `ready:${r.id}`, level: r.level, design: r.design, own: 'car' })),
  ...levels.map((l) => ({ name: `level:${l.id}`, level: l, design: l.reference, own: l.vehicles.length ? vehicleChoiceOf(l.vehicles) : 'car' })),
];
export function go(b: any, calls: string[], traffic: boolean, vehicle = 'car', max = 6000) {
  const r: any = new DisasterRun(b.level, b.design, { traffic, vehicle } as any);
  r.disaster = 'snow';
  const seq: string[] = [];
  let f0 = 0, cut: number | null = null;
  for (const c of calls) {
    f0 = r.frame;
    if (c.includes(':')) { const [d, s] = c.split(':'); r.disaster = d; r.call(s); } else { r.disaster = 'snow'; r.call(c); }
    while (r.phase !== 'ended' && r.frame - f0 < max) { r.step(); if (cut === null && r.cut !== null) cut = r.frame - f0; }
    seq.push(r.ending ?? 'none');
    if (r.ending === 'fell' || r.ending === 'cut') break;
  }
  const fb = r.firstBreak;
  return { seq, broke: fb && +((fb.frame - f0) / 60).toFixed(2), cut: cut && +(cut / 60).toFixed(2), end: +((r.frame - f0) / 60).toFixed(1), name: fb?.name, tally: r.tally, r };
}
