// M18a1 acceptance, the logic half of AC-M18-06: toolbarMaterials(level).
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-06): src/ui/toolbar.ts exports the pure function
//   toolbarMaterials(level): MaterialId[]  (one argument: the pack is found from the level, by packOf(level.id))
// ("in src/ui/toolbar.ts or a DOM-free helper": this file assumes src/ui/toolbar.ts, which loads in Node today; see the report).
//   the level's pack's toolbar 'all-materials' (main): ['road', 'wood', 'steel', 'cable'] whatever the level lists.
//   the level's pack's toolbar 'own-materials' (world): only the level's `materials`, in material-table order, Road first.
// The disabled-and-titled "Locked on this level" states of main levels are DOM and stay as today (the existing M3 and M14 tests).
import { afterEach, describe, expect, it } from 'vitest';
import { clearPackOverrides, withFixturePack } from '../../support/m18-node';

afterEach(() => clearPackOverrides());

describe('AC-M18-06: toolbarMaterials', () => {
  it('AC-M18-06: main pack: exactly road, wood, steel, cable on every main level, whatever the level lists; never a fifth', async () => {
    const { toolbar, packs } = await withFixturePack();
    const main = packs.PACKS[0];
    expect(main.toolbar).toBe('all-materials');
    const lists = new Set<string>();
    for (const level of packs.ALL_LEVELS.slice(0, 10)) {
      expect(toolbar.toolbarMaterials(level), level.id).toEqual(['road', 'wood', 'steel', 'cable']);
      lists.add(level.materials.join());
    }
    expect(lists.size, 'fixture check: the ten levels don’t all list the same materials').toBeGreaterThan(1);
  });

  it('AC-M18-06: world pack: only the level’s own materials, in material-table order, Road first', async () => {
    const { toolbar, packs } = await withFixturePack();
    const world = packs.PACKS[1];
    expect(world.toolbar).toBe('own-materials');
    const fx = world.levels[0];
    expect(fx.materials, 'fixture check: the fixture level lists road and wood').toEqual(['road', 'wood']);
    expect(toolbar.toolbarMaterials(fx)).toEqual(['road', 'wood']);
    expect(toolbar.toolbarMaterials({ ...fx, materials: ['wood', 'road'] }), 'the level’s own order doesn’t matter').toEqual(['road', 'wood']);
    expect(toolbar.toolbarMaterials({ ...fx, materials: ['cable', 'steel', 'road'] })).toEqual(['road', 'steel', 'cable']);
    expect(toolbar.toolbarMaterials({ ...fx, materials: ['road'] })).toEqual(['road']);
  });

  it('AC-M18-06: a world level whose materials omit road still gets Road, first, then its own materials in table order', async () => {
    const { toolbar, packs } = await withFixturePack();
    const world = packs.PACKS[1];
    const fx = world.levels[0];
    expect(toolbar.toolbarMaterials({ ...fx, materials: ['steel', 'cable'] })).toEqual(['road', 'steel', 'cable']);
    expect(toolbar.toolbarMaterials({ ...fx, materials: ['wood', 'cable'] })).toEqual(['road', 'wood', 'cable']);
  });

  it('AC-M18-06: the pack is found from the level: a main level gives four, a fixture-pack level its own', async () => {
    const { toolbar, packs } = await withFixturePack();
    expect(packs.packOf(packs.PACKS[1].levels[0].id)?.id, 'fixture check: the fixture level is registered in world').toBe('world');
    expect(toolbar.toolbarMaterials(packs.ALL_LEVELS[0])).toEqual(['road', 'wood', 'steel', 'cable']);
    expect(toolbar.toolbarMaterials(packs.PACKS[1].levels[0])).toEqual(['road', 'wood']);
  });
});
