import { expect, it } from 'vitest';
import { designCost, parseDesign } from '../../../src/core/design';
import { VEHICLES, type VehicleId } from '../../../src/core/vehicles';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createHash } from 'node:crypto';
import enough from '../../fixtures/sandbox/monster-just-enough.json';
import sturdy from '../../fixtures/sandbox/monster-sturdy.json';
import { SITE, starter } from '../s03/support';

const parse = (data: unknown) => parseDesign(JSON.stringify(data), { anchorIds: SITE.anchors.map(a => a.id) });
const bridges = { 'Just enough': parse(enough), Sturdy: parse(sturdy), Starter: starter() };
const cases: [keyof typeof bridges, string, boolean][] = [
  ['Just enough', 'car', true], ['Just enough', 'truck', true], ['Just enough', 'heavy-truck', true], ['Just enough', 'monster-truck', false],
  ['Sturdy', 'car', true], ['Sturdy', 'truck', true], ['Sturdy', 'heavy-truck', true], ['Sturdy', 'monster-truck', true],
  ['Starter', 'truck', false], ['Starter', 'heavy-truck', false], ['Starter', 'monster-truck', false],
];
it('AC-S8-03: both sandbox designs have their approved costs', () => {
  expect([bridges['Just enough'], bridges.Sturdy].map(b => designCost(b, SITE.anchors))).toEqual([5966, 5446]);
});
for (const [name, type, crosses] of cases) {
  it(`AC-S8-03: ${name} — ${type} ${crosses ? 'crosses' : 'falls'} twice identically`, { timeout: 3000 }, () => {
    const id = type as VehicleId;
    expect(VEHICLES[id], type + ' entry').toBeDefined();
    const level = { ...SITE, vehicles: [id] };
    const design = bridges[name];
    // Compare the bytes of every frame, including signed zero, as well as the full result.
    const run = () => {
      const sim = createSimulation(level, design);
      const trace = createHash('sha256');
      while (!sim.outcome && sim.frameIndex < 900) {
        sim.step();
        const points = [...sim.nodes.map(n => sim.position(n)), ...sim.vehicles.flatMap(v => v.wheels)];
        trace.update(Float64Array.from(points.flatMap(p => [p.x, p.y])));
      }
      return { result: sim.result(), frames: sim.frameIndex, digest: trace.digest('hex') };
    };
    const first = run();
    expect(first.result).toMatchObject(crosses ? { outcome: 'win', reason: 'reached_goal' } : { outcome: 'lose', reason: 'vehicle_fell' });
    expect(run()).toStrictEqual(first);
  });
}
