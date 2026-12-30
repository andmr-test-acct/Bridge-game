import fs from 'node:fs';
import { run, without } from './variants';
import { parseLevelSpec } from '../../../src/core/level';
import { choiceVehicles, VEHICLES } from '../../../src/core/vehicles';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
const L = JSON.parse(fs.readFileSync('docs/ideas/b090-golden-gate/a-level.json', 'utf8')), D = JSON.parse(fs.readFileSync('docs/ideas/b090-golden-gate/a-design.json', 'utf8'));
const hangerAt = (x: number) => without(D, (m) => (m.a === `C${x}` && m.b === `R${x}`));
for (const x of [2, 4, 8, 10, 14, 16, 18, 24]) {
  const d = hangerAt(x);
  console.log(`hanger ${x} out (${d.members.length}):`, ['car', 'heavy-truck'].map((c) => run(L, d, c as never)).join(' | '));
}
// the hanger and its cable joint out: the main cable carried straight on to its neighbours
const d = without(D, (m) => m.a === 'C18' || m.b === 'C18');
d.members.push({ id: 'x1', a: 'C16', b: 'C20', material: 'cable' });
console.log('C18 out, cable straight past it:', ['car', 'truck', 'heavy-truck', 'monster-truck'].map((c) => run(L, d, c as never)).join(' | '));
const sim = createSimulation({ ...parseLevelSpec(L), vehicles: ['car'] }, hangerAt(18), { vehicles: choiceVehicles('car').map((v) => ({ vehicle: VEHICLES[v] })) } as never);
console.log(JSON.stringify(sim.runUntilDone(3600), (k, v) => (Array.isArray(v) && v.length > 6 ? v.slice(0, 3) : v)).slice(0, 900));
