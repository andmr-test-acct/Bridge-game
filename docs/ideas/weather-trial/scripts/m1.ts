import { get, ref } from './lab';
import { createSimulation } from './src/physics/dynamic/simulation';
import { makeShake } from './src/physics/loads/shake';
import { modelFromDesign } from './src/physics/static/analyse';
import { solveTruss } from './src/physics/static/solver';
const l = get('marsh'), d = ref(l);
console.log('banks', JSON.stringify(l.terrain.banks.map((b) => b.polygon)), 'road', JSON.stringify(l.road), 'goal', l.goal.x);
// Does it stand with an anchor gone? (own weight, static)
const m = modelFromDesign(l, d);
for (const gone of [[], ['A1'], ['A2'], ['A1', 'A2']]) { const r = solveTruss({ ...m, supports: m.supports.filter((s) => !gone.includes(s.node)) }); console.log('static without', gone.join('+') || 'nothing', r.stable ? 'stands' : 'MECHANISM ' + r.freeNodes.length + ' free, slack ' + r.slack); }
console.log('cables', d.members.filter((x) => x.material === 'cable').map((x) => `${x.id}:${x.a}-${x.b}`).join(' '));
for (const g of [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) {
  const s = createSimulation(l, d, { shake: makeShake({ strength: g }) }); let rows: string[] = []; let done = 0; let maxR = 0, maxL = 0, low = 0, high = 0; let endAt = '';
  while (!s.outcome) { s.step(); const b = s.breaks.find((q) => q.anchor === 'A1'); if (b) { const p = s.position('A1'); maxR = Math.max(maxR, p.x); maxL = Math.min(maxL, p.x); low = Math.min(low, p.y); high = Math.max(high, p.y); if (!done) { done = 1; rows.push('front at release ' + s.vehicles[0].frontX.toFixed(1)); } } }
  const p = s.position('A1'), r = s.result();
  console.log(g, r.outcome, r.reason, 'breaks', s.breaks.map((b) => `${b.anchor ?? b.member}@${b.time.toFixed(2)}`).join(' ') , rows.join(), `A1 moved right ${(maxR * 100).toFixed(1)}cm left ${(maxL * 100).toFixed(1)} up ${(high * 100).toFixed(1)} down ${(low * 100).toFixed(1)}; end x ${(p.x * 100).toFixed(1)}`, r.leftRoad ? `left road t=${r.leftRoad.time.toFixed(2)} front ${r.leftRoad.frontX.toFixed(2)} wheels ${s.vehicles[0].wheels.map((w) => w.x.toFixed(2))} on [${r.leftRoad.members}]` : '');
}
