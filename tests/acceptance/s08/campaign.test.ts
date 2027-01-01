// Fixed expectations from main 42b57b53. The five changed level digests reflect M23 wording only. No campaign designs stored here.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { PACKS } from '../../../src/levels/packs';
import { VEHICLES, vehicleChoiceLabel, type VehicleId } from '../../../src/core/vehicles';
import { VEHICLE_LOOKS } from '../../../src/render/vehicle-looks';
import { newSave } from '../../../src/sandbox/save-format';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import type { Design } from '../../../src/core/design';
import { determinismCases } from '../../support/determinism-cases';
import { hashRunOn } from '../../support/m18-determinism';
import { worldCaseJson } from '../m18/support/m18-determinism-cases';
import baseline from './baseline.json';

const fleet = Object.keys(baseline.vehicles) as VehicleId[];
it('AC-S8-02: preserve the five existing vehicles and all axle data', () => {
  expect(Object.fromEntries(fleet.map(id => [id, VEHICLES[id]]))).toStrictEqual(baseline.vehicles);
});
it('AC-S8-02: preserve all five existing looks', () => {
  expect(Object.fromEntries(fleet.map(id => [id, VEHICLE_LOOKS[id]]))).toStrictEqual(baseline.looks);
});
it('AC-S8-01: preserve existing picker labels', () => {
  expect((['car', 'truck', 'heavy-truck', 'truck-convoy', 'train'] as const).map(vehicleChoiceLabel))
    .toEqual(['Car (1.2 t)', 'Truck (3.6 t)', 'Heavy truck (7.2 t)', 'Two trucks (convoy)', 'Train (28.0 t)']);
});
it('AC-S8-02: neither campaign pack permits the truck or a picker', () => {
  expect(PACKS.map(p => p.id)).toEqual(['main', 'world']);
  for (const { levels } of PACKS) for (const level of levels) {
    expect(level.vehicles, level.id).not.toContain('monster-truck');
    expect(level.vehicleChoice, level.id).not.toBe(true);
  }
});
const sha = (data: string) => createHash('sha256').update(data).digest('hex');
// Revised 2026-12-30 (M29: Suspension's card only; user approved M29)
it('AC-S8-02: every campaign scenario hash and complete level digest stays fixed', () => {
  const levels = PACKS.flatMap(p => p.levels.map(level => {
    const save = newSave({ level, packId: p.id, name: 'Baseline', start: 'empty', design: { schemaVersion: 1, joints: [], members: [] } }, 's1', '2026-12-26T00:00:00Z');
    return [level.id, [save.source.levelHash, sha(JSON.stringify(level))]];
  }));
  expect(Object.fromEntries(levels)).toEqual(baseline.levels);
});

for (const [pack, file, digest] of [
  ['main', 'hashes.json', '7b72e59d51b550f266fd13b48afb472144f20f3e4d3ed867367d71d6c927b217'], // B-035 revision: Marsh's runs
  ['world', 'hashes-world.json', 'fdb68aec1d826547333128792adff415ef53b36687e5bfe955519a54f1942084'], // M18d2 revision
] as const) {
  it(`AC-S8-02: ${file} stays byte-identical and all runs match, including every reference win`, { timeout: 30000 }, () => {
    const raw = readFileSync('tests/fixtures/determinism/' + file, 'utf8');
    expect(sha(raw)).toBe(digest);
    const levels = PACKS.find(p => p.id === pack)!.levels;
    const cases = pack === 'main' ? determinismCases() : worldCaseJson().map(c => ({ name: c.name, level: c.levelId, design: c.design as Design }));
    const runs = JSON.parse(raw).runs;
    expect(cases.map(c => c.name).sort()).toEqual(Object.keys(runs).sort());
    for (const c of cases) {
      const level = levels.find(l => l.id === c.level)!;
      expect(hashRunOn(level, c.design), c.name).toEqual(runs[c.name]);
      if (c.name.endsWith('/reference')) expect(createSimulation(level, c.design).runUntilDone().outcome, c.name).toBe('win');
    }
  });
}
