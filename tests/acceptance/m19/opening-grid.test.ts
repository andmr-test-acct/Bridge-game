// M19a acceptance, slice 1: levels open on Grid 0.5 m (AC-M19-04), the logic half. The browser half is opening-grid.spec.ts.
//
// Contract (docs/acceptance/M19-usability.md, AC-M19-04):
//   src/ui/builder.ts  a new `Builder` has `gridSize` 0.5 when its level's gridSpacing is 1, and the gridSpacing itself when that is
//                      0.5 or 0.25; any other spacing gives 0.5. `newVisit()` puts the opening size back. The cycle is unchanged
//                      (1 -> 0.5 -> 0.25 -> 1). No level file's gridSpacing changes.
// "No level change" compares gridSpacing only: slice 2 changes hint text and notes in level files.
import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import { DEFAULT_LEVEL, type LevelSpec } from '../../../src/core/level';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { Builder } from '../../../src/ui/builder';
import { byId, FIRST_CROSSING } from '../../support/level-ids';

const builderFor = (level: LevelSpec) => new Builder(new Editor(level));
const levelOf = (id: string): LevelSpec => (id === 'sandbox' ? DEFAULT_LEVEL : byId(ALL_LEVELS, id));

/** Every level there is on 2026-12-22, its gridSpacing as it is today, and the size it opens on. */
const LEVELS_TODAY: [id: string, gridSpacing: number, opens: number][] = [
  ['first-crossing', 1, 0.5],
  ['wider-gap', 1, 0.5],
  ['stronger-stuff', 1, 0.5],
  ['soft-ground', 1, 0.5],
  ['river-crossing', 1, 0.5],
  ['cable-stays', 1, 0.5],
  ['marsh', 1, 0.5],
  ['heavy-river', 1, 0.5],
  ['the-canyon', 1, 0.5],
  ['last-crossing', 1, 0.5],
  ['sandbox', 1, 0.5],
  ['stone-arch', 0.25, 0.25],
  ['stone-viaduct', 0.25, 0.25],
];

describe('AC-M19-04: the opening grid', () => {
  it.each(LEVELS_TODAY)('AC-M19-04: %s (gridSpacing %d) opens on %d m', (id, _spacing, opens) => {
    expect(builderFor(levelOf(id)).gridSize).toBe(opens);
  });

  it('AC-M19-04: no level’s gridSpacing changes (every level is as it is today)', () => {
    for (const [id, spacing] of LEVELS_TODAY) expect(levelOf(id).gridSpacing, id).toBe(spacing);
  });

  it.each([
    [1, 0.5],
    [0.5, 0.5],
    [0.25, 0.25],
    [0.4, 0.5],
    [2, 0.5],
  ])('AC-M19-04: a level with gridSpacing %d opens on %d m', (gridSpacing, opens) => {
    const raw = { ...(byId(BUNDLED_LEVEL_JSON, FIRST_CROSSING) as object), gridSpacing };
    expect(validateLevel(raw), 'fixture check: the changed level is valid').toEqual([]);
    expect(builderFor(loadLevel(raw)).gridSize).toBe(opens);
  });

  it('AC-M19-04: cycling goes 0.5 -> 0.25 -> 1 -> 0.5 from the opening size', () => {
    const b = builderFor(levelOf(FIRST_CROSSING));
    const seen = [b.gridSize];
    for (let i = 0; i < 3; i++) {
      b.cycleGrid();
      seen.push(b.gridSize);
    }
    expect(seen).toEqual([0.5, 0.25, 1, 0.5]);
  });

  it.each([
    [FIRST_CROSSING, 0.5],
    ['stone-arch', 0.25],
  ])('AC-M19-04: a new visit to %s opens on %d m again, whatever you chose', (id, opens) => {
    for (const presses of [1, 2]) {
      const b = builderFor(levelOf(id));
      for (let i = 0; i < presses; i++) b.cycleGrid();
      expect(b.gridSize, 'fixture check: another size is chosen').not.toBe(opens);
      b.newVisit();
      expect(b.gridSize, `after ${presses} presses`).toBe(opens);
    }
  });
});
