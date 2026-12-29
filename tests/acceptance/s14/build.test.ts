// S14 logic: you can build and test on every site (AC-S14-04). Contract: ./support.ts. The holding bridges are the starter and the
// source levels' own, read from the level files when the test runs: none is written out here.
import { describe, expect, it } from 'vitest';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import type { MaterialId } from '../../../src/core/materials';
import { VEHICLE_CHOICES } from '../../../src/core/vehicles';
import { PROGRESS_KEY } from '../../../src/storage/progress';
import { toolbarMaterials } from '../../../src/ui/toolbar';
import { newGame, run } from '../m22/support/game';
import { Memory } from '../s01/fixtures';
import { holding, openSite } from './support';
import { ALL_MATERIALS, SITE_ROWS } from './table';

const campaignRecord = { stars: 2, ownStars: 2, assistedStars: 0, hints: 1, best: { stars: 2, cost: 100, design: { schemaVersion: 1, joints: [], members: [] } }, last: null };
function seeded() {
  const memory = new Memory();
  memory.json(PROGRESS_KEY, { version: 1, levels: { 'first-crossing': campaignRecord, 'river-crossing': { ...campaignRecord, stars: 1, ownStars: 1, hints: 2 } } });
  return memory;
}
const campaignOf = (memory: Memory) =>
  Object.entries(JSON.parse(memory.data.get(PROGRESS_KEY)!).levels).filter(([id]) => !id.startsWith('sandbox'));

describe('building on every site', () => {
  for (const row of SITE_ROWS) {
    it(`AC-S14-04: ${row.name}: all five materials can be placed, and each has its toolbar button`, () => {
      const game = newGame(new Memory());
      openSite(game, row.id);
      expect(toolbarMaterials(game.level)).toEqual(ALL_MATERIALS);
      for (const material of ALL_MATERIALS as MaterialId[]) {
        const done = game.editor.addMember({ x: 0, y: 0 }, { x: 1, y: 1 }, material);
        expect(done.ok, `${material}: ${done.reason}`).toBe(true);
        expect(game.editor.design.members.map((m) => m.material)).toEqual([material]);
        game.editor.undo();
      }
      expect(game.vehicleChoice, 'the car to start with').toBe('car');
    });

    it(`AC-S14-04: ${row.name}: Lay road reaches the other bank in ${row.road} pieces`, () => {
      const game = newGame(new Memory());
      openSite(game, row.id);
      expect(game.editor.layRoad().ok).toBe(true);
      const { members } = game.editor.design;
      expect(members).toHaveLength(row.road);
      expect(members.every((m) => m.material === 'road')).toBe(true);
      expect(members.some((m) => m.a === 'A2' || m.b === 'A2'), 'it reaches A2').toBe(true);
    });

    it(`AC-S14-04: ${row.name}: every vehicle choice can be tested and every run ends with a result`, () => {
      for (const vehicle of VEHICLE_CHOICES) {
        const memory = seeded();
        const before = campaignOf(memory);
        const game = newGame(memory);
        openSite(game, row.id);
        game.editor.restore(holding(row));
        game.setVehicleChoice(vehicle);
        expect(game.vehicleChoice, vehicle).toBe(vehicle);
        const result = run(game);
        expect(['win', 'lose'], vehicle).toContain(result.outcome);
        if (vehicle === 'car') {
          expect(result.outcome, 'fixture check: the bridge carries a car').toBe('win');
          // Passes at any cost: no stars, hints, card or Next (AC-M22-06).
          expect(result).toMatchObject({ passed: true, stars: 0, hintsUsed: 0, card: null, canGoNext: false, thresholds: null, overBudgetBy: null });
          if (row.id === 'sandbox:gorge' || row.id === 'sandbox:wide')
            expect(result.cost, 'fixture check: dearer than the free build’s hidden budget').toBeGreaterThan(DEFAULT_LEVEL.budget);
        }
        expect(campaignOf(memory), `${vehicle}: campaign stars, hints and best designs`).toEqual(before);
      }
    });
  }

  for (const id of ['sandbox:river', 'sandbox:wide']) {
    it(`AC-S14-04: ${id}: piers can be bought and sold, and their price is in the cost`, () => {
      const game = newGame(new Memory());
      openSite(game, id);
      const slots = game.level.pierSlots ?? [];
      expect(slots.length, 'fixture check: the site has piers').toBeGreaterThan(0);
      for (const slot of slots) {
        expect(slot.cost, `fixture check: ${slot.id} has a price`).toBeGreaterThan(0);
        expect(game.editor.buyPier(slot.id).ok).toBe(true);
        expect(game.editor.cost()).toBe(slot.cost);
        expect(game.editor.sellPier(slot.id).ok).toBe(true);
        expect(game.editor.cost()).toBe(0);
      }
    });
  }
});
