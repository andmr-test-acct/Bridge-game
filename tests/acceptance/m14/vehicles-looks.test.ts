// M14b acceptance, the vehicles' colours (AC-M14-09): VEHICLE_LOOKS, rule C4, the colour-blind check and the effect colours.
// Logic only; docs/acceptance/M14-visual-polish.md, "M14b: vehicles and effects".
//
// Contract (tests/support/hook-m14b.ts has the full list):
//   src/render/vehicle-looks.ts  VEHICLE_LOOKS: Record<VehicleId, VehicleLook>, VehicleLook = { body, pattern: { kind, colour }, trim,
//                                windows, wheel, hub, lengthM, heightM, frontOverhangM, wheelRadiusM }.
//   M14a: src/render/looks.ts deltaE2000, MATERIAL_LOOKS, guideColour. Existing: analysisColour, STRESS_COLOURS, BROKEN_COLOUR, SLACK_COLOUR.
// The reserved colours are read from the palettes (ramps sampled every 1%); only the brief's fixed hex values (highlight, selection,
// guide outline and the building-feedback colours, "as they are" in brief §1.1) are written out here.
import { describe, expect, it } from 'vitest';
import { ROAD_VEHICLE_IDS, VEHICLE_IDS } from '../../../src/core/vehicles'; // M18b2 revision
import { analysisColour, SLACK_COLOUR } from '../../../src/render/analysis-colours';
import { deltaE2000, guideColour, MATERIAL_LOOKS } from '../../../src/render/looks';
import { BROKEN_COLOUR, STRESS_COLOURS } from '../../../src/render/stress-colours';
import { VEHICLE_LOOKS } from '../../../src/render/vehicle-looks';
import { CONFETTI_COLOURS, PUFF_COLOUR } from '../../support/hook-m14b';

// The table and the colour rules below are the road vehicles'; the train's colours are M18b2's (AC-M18-24). // M18b2 revision
const TYPES = [...ROAD_VEHICLE_IDS]; // M18b2 revision
const coloursOf = (id: (typeof TYPES)[number]) => [VEHICLE_LOOKS[id].body, VEHICLE_LOOKS[id].pattern.colour];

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
/** What is on screen when effects play (decision B4): ok, warn, danger, broken, highlight. */
const ON_SCREEN = [STRESS_COLOURS.ok, STRESS_COLOURS.warn, STRESS_COLOURS.danger, BROKEN_COLOUR, '#ffd54f'];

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

describe('AC-M14-09: each vehicle type has its own colours', () => {
  it('AC-M14-09: VEHICLE_LOOKS holds exactly the table (body and pattern), and brief §1.4’s trim, windows, wheel and hub for every type', () => {
    expect(Object.keys(VEHICLE_LOOKS).sort()).toEqual([...VEHICLE_IDS].sort()); // M18b2 revision
    const table = {
      car: { body: '#ec4899', kind: 'dots', colour: '#f27fb8' },
      truck: { body: '#8b5cf6', kind: 'two-tone', colour: '#8055e2' },
      'heavy-truck': { body: '#0e9f9a', kind: 'hatch', colour: '#0b827e' },
    } as const;
    for (const id of TYPES) {
      const l = VEHICLE_LOOKS[id];
      expect([l.body.toLowerCase(), l.pattern.kind, l.pattern.colour.toLowerCase()], id).toEqual([table[id].body, table[id].kind, table[id].colour]);
      expect([l.trim.toLowerCase(), l.windows.toLowerCase(), l.wheel.toLowerCase(), l.hub.toLowerCase()], `${id}: brief §1.4`).toEqual(['#fff4e0', '#9fe6ff', '#2a2738', '#e8e6f0']);
    }
  });

  it('AC-M14-09 (rule C4): every body and pattern colour is at least ΔE2000 18 from brief §1.1’s table, the material fills and the road’s guide dash, and 15 from the building-feedback colours', () => {
    const r1 = reserved();
    expect(r1.length, 'fixture check: the reserved set includes both ramps sampled every 1%').toBeGreaterThan(200);
    for (const id of TYPES) {
      expect(lowest(coloursOf(id), r1), `${id} against §1.1, the fills and the dash`).toBeGreaterThanOrEqual(18); // probed: 20.1, 18.3, 22.8
      expect(lowest(coloursOf(id), FEEDBACK), `${id} against the building-feedback colours`).toBeGreaterThanOrEqual(15); // probed: 24.7, 16.9, 16.5
    }
  });

  it('AC-M14-09 (rule C4): any colour of one type is at least ΔE2000 20 from every colour of another type', () => {
    for (const a of TYPES) {
      for (const b of TYPES) {
        if (a >= b) continue;
        expect(lowest(coloursOf(a), coloursOf(b)), `${a} against ${b}`).toBeGreaterThanOrEqual(20); // probed: 25.4, 36.5, 51.3
      }
    }
  });

  it('AC-M14-09: with deuteranopia and protanopia (Machado, full), types under ΔE2000 20 apart differ in pattern kind and by at least 1.5 m in length', () => {
    let tight = 0;
    for (const [name, m] of Object.entries(MACHADO)) {
      for (const a of TYPES) {
        for (const b of TYPES) {
          if (a >= b) continue;
          const d = lowest(coloursOf(a).map((c) => simulate(c, m)), coloursOf(b).map((c) => simulate(c, m)));
          if (d >= 20) continue;
          tight++;
          expect(VEHICLE_LOOKS[a].pattern.kind, `${name}: ${a} and ${b} (ΔE ${d.toFixed(1)}) differ by pattern`).not.toBe(VEHICLE_LOOKS[b].pattern.kind);
          expect(Math.abs(VEHICLE_LOOKS[a].lengthM - VEHICLE_LOOKS[b].lengthM), `${name}: ${a} and ${b} differ by length`).toBeGreaterThanOrEqual(1.5);
        }
      }
    }
    // Fixture check (probed 2026-12-07: car–heavy truck 8.2 and 11.6, car–truck 12.6 under protanopia): the pairs exist, so the check bites.
    expect(tight, 'at least the car and heavy truck are close for a colour-blind player').toBeGreaterThanOrEqual(2);
  });

  it('AC-M14-09: the effect colours stay at least ΔE2000 15 from ok, warn, danger, broken and highlight (splinters are the broken colour on purpose)', () => {
    expect(CONFETTI_COLOURS.length).toBe(6);
    for (const c of [...CONFETTI_COLOURS, PUFF_COLOUR]) {
      expect(lowest([c], ON_SCREEN), `${c} against what is on screen`).toBeGreaterThanOrEqual(15); // probed: lowest 21.6 (cream against highlight)
    }
    expect(deltaE2000('#8d6e63', BROKEN_COLOUR), 'the splinters are the broken colour').toBeLessThan(0.5);
  });
});
