// M5 acceptance (added 2026-11-21 from M7 play-testing): the worst case includes soil anchors (AC-M5-28), and
// "% across" means where the front wheels are, as a share of the gap, everywhere (AC-M5-29).
//
// Contract:
//   DesignAnalysis (src/physics/static/analyse.ts) gains
//     critical: { kind: 'member' | 'anchor'; id: string; utilisation: number } | null
//   — for 'envelope', what governs the critical position (the highest utilisation of any member or soil anchor);
//   null for the other load cases.
//   src/physics/static/vehicle-loads.ts exports
//     frontWheelsText(road: { start: Vec2; end: Vec2 }, deck, vehicle, s): string
//   — "front wheels 31% across", or "front wheels past the far bank, rear wheels 80% across".
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import type { LoadedLevel } from '../../../src/core/level';
import { LEVELS } from '../../../src/levels';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { analyseDesign, deckFromDesign, levelVehicle } from '../../../src/physics/static/analyse';
import { sweepPositions } from '../../../src/physics/static/envelope';
import { frontAxleX, frontWheelsText } from '../../../src/physics/static/vehicle-loads';
import fs from 'node:fs';
import path from 'node:path';
import { byId } from '../../support/level-ids';
import { REPO_ROOT } from '../../support/repo';

const referenceOf = (level: LoadedLevel, swap?: 'steel'): Design => {
  const anchorIds = [...level.anchors.map((a) => a.id), ...(level.pierSlots ?? []).map((p) => p.id)];
  const d = parseDesign(JSON.stringify(level.reference), { anchorIds });
  return swap ? { ...d, members: d.members.map((m) => (m.material === 'wood' ? { ...m, material: swap } : m)) } : d;
};
const soft = byId(LEVELS, 'soft-ground'); // by ID: level 2 before M11, level 4 after (M11 decision 1)
// Revised 2026-12-16 (M15): Soft ground's new reference has struts to the lower anchors, and in steel it passes. The steel
// checks use the old two-anchor reference (the wood truss of tests/fixtures/validation/fragile.json), on today's level.
const OLD_REFERENCE = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/validation/fragile.json'), 'utf8')).reference as unknown;
const softOld = { ...soft, reference: OLD_REFERENCE } as LoadedLevel;
const ratioAcross = (level: LoadedLevel, x: number) => (x - level.road.start.x) / (level.road.end.x - level.road.start.x);

describe('AC-M5-28: the worst case includes the soil anchors', () => {
  it('AC-M5-28: level 2 in steel: the worst case is soil anchor A1 over 100%, where A1 is most loaded', () => {
    const steel = referenceOf(softOld, 'steel');
    const env = analyseDesign(soft, steel, { loadCase: 'envelope' });
    expect(env.critical).toMatchObject({ kind: 'anchor', id: 'A1' });
    expect(env.critical!.utilisation).toBeGreaterThan(1);
    expect(env.reactions.A1.utilisation).toBeCloseTo(env.critical!.utilisation, 9);

    // Independently: sweep single positions and find where A1 is most loaded.
    const deck = deckFromDesign(soft, steel);
    const vehicle = levelVehicle(soft);
    let best = { s: 0, u: -1 };
    for (const p of sweepPositions(deck, vehicle)) {
      const r = analyseDesign(soft, steel, { loadCase: 'vehicle', s: p.s });
      const u = r.reactions.A1.utilisation!;
      if (u > best.u) best = { s: p.s, u };
    }
    expect(Math.abs(frontAxleX(deck, vehicle, env.vehicleS!) - frontAxleX(deck, vehicle, best.s))).toBeLessThanOrEqual(0.2);
    expect(env.critical!.utilisation).toBeCloseTo(best.u, 6);
  });

  it('AC-M5-28: the test of that design fails with A1 pulling out, near the worst case (within 10% of the span)', () => {
    const steel = referenceOf(softOld, 'steel');
    const env = analyseDesign(soft, steel, { loadCase: 'envelope' });
    const deck = deckFromDesign(soft, steel);
    const predicted = ratioAcross(soft, frontAxleX(deck, levelVehicle(soft), env.vehicleS!));
    const r = createSimulation(soft, steel).runUntilDone(60);
    expect(r.failure).toMatchObject({ anchorId: 'A1', mode: 'anchor_pullout' });
    expect(Math.abs(r.failure!.vehicleXRatio! - predicted)).toBeLessThanOrEqual(0.1);
  });

  it('AC-M5-28: with every member and anchor under capacity, the critical position is still the most-loaded member’s', () => {
    for (const level of [LEVELS[0], soft]) {
      const design = referenceOf(level);
      const env = analyseDesign(level, design, { loadCase: 'envelope' });
      const maxMember = Math.max(...Object.values(env.members).map((m) => m.utilisation));
      expect(maxMember, `${level.id}: fixture check`).toBeLessThan(1);
      const anchors = Object.values(env.reactions).filter((x) => x.utilisation !== null);
      expect(anchors.every((x) => x.utilisation! < 1), `${level.id}: anchors under capacity`).toBe(true);
      // Under capacity everywhere: the governing item is whichever is most loaded, and its utilisation is the
      // largest of every member's envelope value and every soil anchor's worst value.
      expect(env.critical).not.toBeNull();
      expect(env.critical!.utilisation).toBeGreaterThanOrEqual(maxMember - 1e-9);
    }
  });

  it('AC-M5-28: rock anchors have no capacity and never govern', () => {
    const level = LEVELS[0];
    expect(level.anchors.every((a) => a.type === 'rock')).toBe(true);
    const env = analyseDesign(level, referenceOf(level), { loadCase: 'envelope' });
    expect(env.critical!.kind).toBe('member');
    for (const a of level.anchors) expect(env.reactions[a.id].utilisation).toBeNull();
  });

  it('AC-M5-28: other load cases have no critical item', () => {
    expect(analyseDesign(soft, referenceOf(soft), { loadCase: 'vehicle', s: 0.4 }).critical).toBeNull();
    expect(analyseDesign(soft, referenceOf(soft), { loadCase: 'self-weight' }).critical).toBeNull();
  });
});

describe('AC-M5-29: "% across" is where the front wheels are, as a share of the gap', () => {
  const level = LEVELS[0];
  const design = referenceOf(level);
  const deck = deckFromDesign(level, design);
  const vehicle = levelVehicle(level);
  const span = level.road.end.x - level.road.start.x;
  const wheelbase = Math.max(...vehicle.axles.map((a) => a.offset));

  it('AC-M5-29: front wheels on the bridge: "front wheels N% across", N from the front axle over the road span', () => {
    for (const s of [0.1, 0.3, 0.5]) {
      const x = frontAxleX(deck, vehicle, s);
      const n = Math.round(ratioAcross(level, x) * 100);
      expect(x).toBeLessThanOrEqual(level.road.end.x);
      expect(frontWheelsText(level.road, deck, vehicle, s)).toBe(`front wheels ${n}% across`);
    }
  });

  it('AC-M5-29: front wheels past the far bank: says so, with the rear wheels’ position', () => {
    const s = 0.95;
    const x = frontAxleX(deck, vehicle, s);
    expect(x, 'fixture check: front wheels past the far bank').toBeGreaterThan(level.road.end.x);
    const rear = Math.round(((x - wheelbase - level.road.start.x) / span) * 100);
    expect(frontWheelsText(level.road, deck, vehicle, s)).toBe(`front wheels past the far bank, rear wheels ${rear}% across`);
  });

  it('AC-M5-29: the same measure as the failure banner (SimResult.failure.vehicleXRatio)', () => {
    const steel = referenceOf(softOld, 'steel');
    const r = createSimulation(soft, steel).runUntilDone(60);
    const f = r.failure!;
    // The banner's percentage is the front axle across the road over the gap: the same formula as above.
    const softDeck = deckFromDesign(soft, steel);
    const v = levelVehicle(soft);
    // The position s at which the front axle is exactly where the banner says it was.
    const x0 = frontAxleX(softDeck, v, 0);
    const travel = frontAxleX(softDeck, v, 1) - x0;
    const sAtFailure = (soft.road.start.x + f.vehicleXRatio! * (soft.road.end.x - soft.road.start.x) - x0) / travel;
    expect(frontWheelsText(soft.road, softDeck, v, sAtFailure)).toBe(`front wheels ${Math.round(f.vehicleXRatio! * 100)}% across`);
  });
});
