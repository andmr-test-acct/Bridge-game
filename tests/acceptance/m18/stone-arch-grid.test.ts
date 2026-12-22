// M19a revision, 2026-12-22 (AC-M19-04): 1 m levels and odd spacings now open on 0.5 m, not 1 m.
// M18a2 acceptance: the snap opens at the level's grid (Conventions (M18a2), "The snap opens at the level's grid"; AC-M18-13). Logic only.
// Added 2026-12-19 (the user: the Stone arch must open on "Grid 0.25 m"; the design-reviewer saw it open on "Grid 1 m").
//
// Contract: a new `Builder` (src/ui/builder.ts) starts at its editor's level's `gridSpacing` when that is one of `GRID_SIZES` (1, 0.5, 0.25),
// otherwise at 1 m. `Builder.gridSize` is the public field the existing button reads. The button's cycle (1 -> 0.5 -> 0.25 -> 1) is unchanged.
// The browser half (the "grid-size" button reads "Grid 0.25 m" when the level opens) is in stone-arch-touch.spec.ts.
import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import { DEFAULT_LEVEL, type LevelSpec } from '../../../src/core/level';
import { LEVELS } from '../../../src/levels';
import { Builder, GRID_SIZES } from '../../../src/ui/builder';
import { FIRST_CROSSING } from '../../support/level-ids';
import { stoneArch } from './support/m18-stone';

const builderFor = (level: LevelSpec) => new Builder(new Editor(level));

describe('AC-M18-13: a new Builder opens at the level’s grid', () => {
  it('AC-M18-13: the Stone arch (gridSpacing 0.25) opens on 0.25 m', () => {
    const level = stoneArch();
    expect(level.gridSpacing, 'fixture check: the level asks for 0.25').toBe(0.25);
    expect(builderFor(level).gridSize).toBe(0.25);
  });

  it('AC-M18-13: First crossing and the sandbox (gridSpacing 1) open on 0.5 m', () => { // M19a revision
    const first = LEVELS.find((l) => l.id === FIRST_CROSSING)!;
    expect(first.gridSpacing, 'fixture check: First crossing asks for 1').toBe(1);
    expect(builderFor(first).gridSize).toBe(0.5); // M19a revision
    expect(builderFor(DEFAULT_LEVEL).gridSize).toBe(0.5); // M19a revision
  });

  it('AC-M18-13: a spacing that is not one of the snap sizes (here 0.4) opens on 0.5 m; so does 0.5', () => { // M19a revision
    expect(GRID_SIZES as readonly number[], 'fixture check: the snap sizes').toEqual([1, 0.5, 0.25]);
    expect(builderFor({ ...stoneArch(), gridSpacing: 0.4 }).gridSize).toBe(0.5); // M19a revision
    expect(builderFor({ ...stoneArch(), gridSpacing: 0.5 }).gridSize).toBe(0.5);
  });

  it('AC-M18-13: the button still cycles 1 -> 0.5 -> 0.25 -> 1 from the opening size', () => {
    const b = builderFor(stoneArch());
    const seen: number[] = [b.gridSize];
    for (let i = 0; i < 3; i++) {
      b.cycleGrid();
      seen.push(b.gridSize);
    }
    expect(seen).toEqual([0.25, 1, 0.5, 0.25]);
  });
});
