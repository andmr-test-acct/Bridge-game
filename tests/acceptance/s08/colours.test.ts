import { expect, it } from 'vitest';
import { analysisColour, SLACK_COLOUR } from '../../../src/render/analysis-colours';
import { deltaE2000, guideColour, MATERIAL_LOOKS } from '../../../src/render/looks';
import { BROKEN_COLOUR, STRESS_COLOURS } from '../../../src/render/stress-colours';
import { VEHICLE_LOOKS } from '../../../src/render/vehicle-looks';
/** Brief §1.1's table: stress colours, both ramps (every 1%, and the overloaded end), slack, broken, highlight, selection, guide outline;
 *  M14a's material fills and the road's guide dash. */
function reserved(): string[] {
  const out: string[] = [...Object.values(STRESS_COLOURS), BROKEN_COLOUR, SLACK_COLOUR, '#ffd54f', '#ffb300', '#111827', guideColour('road')];
  out.push(...Object.values(MATERIAL_LOOKS).map((l) => l.fill));
  for (let i = 0; i <= 100; i++) for (const s of ['tension', 'compression'] as const) out.push(analysisColour(s, i / 100, 1));
  for (let i = 1; i <= 50; i++) for (const s of ['tension', 'compression'] as const) out.push(analysisColour(s, 1 + i / 100, 1));
  return out;
}
/** The building-feedback colours: snap target, hover, invalid, reaction, member and load arrows (brief §1.1). */
const FEEDBACK = ['#10b981', '#3b82f6', '#d32f2f', '#2e7d32', '#6a1b9a', '#37474f'];
const lowest = (cs: string[], against: string[]) => Math.min(...cs.flatMap((c) => against.map((r) => deltaE2000(c, r))));

// Machado, Oliveira and Fernandes (2009), severity 1.0, applied on linear RGB.
const MACHADO = {
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
};
const toLinear = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * Math.min(1, Math.max(0, v)) : 1.055 * Math.min(1, Math.max(0, v)) ** (1 / 2.4) - 0.055);
function simulate(hex: string, m: number[][]): string {
  const lin = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16)));
  const out = m.map((row) => fromLinear(row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]));
  return `#${out.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

// C4 oracle above from AC-M14-09. Include the two train entries in both comparisons.
import type { VehicleId } from '../../../src/core/vehicles';
const truck = VEHICLE_LOOKS['monster-truck' as VehicleId];
const colours = () => {
  expect(truck, 'monster-truck look').toBeDefined();
  return [truck.body, truck.pattern.colour];
};
const others = ['car', 'truck', 'heavy-truck', 'locomotive', 'wagon'] as const;
it('AC-S8-05: mint body, pale bolt and shared details', () => {
  expect(truck).toMatchObject({ body: '#72ffb6', pattern: { kind: 'bolt', colour: '#f6ffcc' }, trim: '#fff4e0', windows: '#9fe6ff', wheel: '#2a2738', hub: '#e8e6f0' });
});
it('AC-S8-05: both colours clear reserved colours, ramps, fills and guide by 18', () => {
  expect(lowest(colours(), reserved())).toBeGreaterThanOrEqual(18);
});
it('AC-S8-05: both colours clear building feedback by 15', () => {
  expect(lowest(colours(), FEEDBACK)).toBeGreaterThanOrEqual(15);
});
it('AC-S8-05: both colours clear every other body and pattern by 20', () => {
  for (const id of others) {
    const other = VEHICLE_LOOKS[id];
    expect(lowest(colours(), [other.body, other.pattern.colour]), id).toBeGreaterThanOrEqual(20);
  }
});
for (const [name, matrix] of Object.entries(MACHADO)) {
  it(`AC-S8-05: ${name} preserves 20 or distinct patterns and 1.5 m length separation`, () => {
    for (const id of others) {
      const other = VEHICLE_LOOKS[id];
      const sim = (c: string) => simulate(c, matrix);
      const distance = lowest(colours().map(sim), [other.body, other.pattern.colour].map(sim));
      if (distance >= 20) continue;
      expect(truck.pattern.kind, id).not.toBe(other.pattern.kind);
      expect(Math.abs(truck.lengthM - other.lengthM), id).toBeGreaterThanOrEqual(1.5);
    }
  });
}
