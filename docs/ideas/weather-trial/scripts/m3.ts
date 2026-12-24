import { get, ref } from './lab';
import { createSimulation } from './src/physics/dynamic/simulation';
import { makeShake } from './src/physics/loads/shake';
import { modelFromDesign, deckFromDesign, levelVehicle } from './src/physics/static/analyse';
import { solveTruss } from './src/physics/static/solver';
import { vehicleNodeLoads } from './src/physics/static/vehicle-loads';
const l = get('marsh'), d = ref(l), m = modelFromDesign(l, d), deck = deckFromDesign(l, d), v = levelVehicle(l);
const pct = (r: any) => Math.round(100 * Math.max(...Object.values(r.members).map((q: any) => q.utilisation)));
console.log('STATIC, A1 gone, truck at:');
for (const s of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) { const loads = vehicleNodeLoads(deck, v, s).loads; const r: any = solveTruss({ ...m, supports: m.supports.filter((q) => q.node !== 'A1'), loads }); const r0: any = solveTruss({ ...m, loads });
  console.log(` s=${s} front x=${(20 * s).toFixed(0)}`, r.stable ? `stands, worst ${pct(r)}%, slack ${r.slack.join()||'-'}` : `NO balance, slack ${r.slack.join()}`, '| intact: A1 reaction', r0.reactions.A1.fx.toFixed(1), r0.reactions.A1.fy.toFixed(1), 'slack', r0.slack.join() || '-'); }
const weak = { ...l, anchors: l.anchors.map((a) => (a.id === 'A1' ? { ...a, capacity: 0.01 } : a)) };
const trace = (name: string, lev: any, opts: object, ts: number[]) => { const s = createSimulation(lev, d, opts); console.log(name); let k = 0; let ke = '';
  while (k < ts.length) { s.step(); if (s.time + 1e-6 >= ts[k]) { k++; const p = (i: string) => { const q = s.position(i); return `${q.x.toFixed(2)},${q.y.toFixed(2)}`; }; console.log(`  t=${s.time.toFixed(1)} A1 ${p('A1')} J2 ${p('J2')} J5 ${p('J5')} A2 ${p('A2')} rollerLoose ${s.released('A2')} truck ${s.vehicles[0]?.frontX.toFixed(1) ?? '-'} cables ${['M32', 'M33', 'M35', 'M37'].map((c) => s.member(c).broken ? 'X' : s.member(c).force.toFixed(0)).join('/')} ${s.breaks.map((b) => b.anchor ?? b.member)}`); } } console.log('  ->', s.outcome?.outcome); };
console.log('joints', d.joints.map((j) => `${j.id}:${j.x},${j.y}`).join(' '));
trace('A1 gone from the start, NO shaking, NO truck', weak, { vehicles: [], timeLimit: 20 }, [0.1, 0.3, 0.6, 1, 2, 4, 8]);
trace('A1 gone from the start, NO shaking, truck', weak, {}, [0.5, 1, 2, 3, 4, 5, 6, 7]);
trace('shake 0.5', l, { shake: makeShake({ strength: 0.5 }) }, [3.5, 3.7, 4, 4.3, 4.6, 5, 5.5, 6, 7]);
trace('shake 0.4', l, { shake: makeShake({ strength: 0.4 }) }, [4.4, 4.7, 5, 5.5, 6, 6.5, 6.7, 7]);
