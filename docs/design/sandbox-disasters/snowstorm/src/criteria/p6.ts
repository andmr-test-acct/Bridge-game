import { READY } from './new/src/sandbox/starter';
import { DisasterRun } from './new/src/ui/sandbox/disaster-run';
import { diagnose } from './new/src/learning/diagnosis';
import { SNOW } from './new/src/physics/events/snow'; (SNOW as any).strong = 0.15;
import { choiceVehicles } from './new/src/core/vehicles';
for (const [n, s, v, t, reps] of [[0, 'severe', 'car', true, 1], [0, 'severe', 'car', false, 1], [0, 'extreme', 'car', true, 1], [2, 'severe', 'car', true, 1], [1, 'strong', 'car', true, 2], [0, 'severe', 'train', true, 1], [4, 'severe', 'car', true, 1]] as any) {
  const b = READY[n]; const r: any = new DisasterRun(b.level, b.design, { traffic: t, vehicle: v }); r.disaster = 'snow';
  for (let k = 0; k < reps; k++) { r.call(s); while (r.phase !== 'ended') r.step(); }
  if (!r.firstBreak) { console.log(n, s, r.ending, JSON.stringify(r.closest)); continue; }
  const { card } = diagnose({ level: { ...b.level, vehicles: choiceVehicles(v) } as any, design: b.design, result: r.sim.result(), vehicles: r.sim.vehicles } as any);
  console.log(b.name, s, v, t, r.ending, r.firstBreak.frame, '|', r.firstBreak.name, '|', card.why, '|', card.what);
}
