// M20b acceptance: River crossing and Heavy river say once what piers cost (AC-M20-38; revises AC-M16-08).
//
// Contract: the two levels' `description` in src/levels/, and `levelNoteText` (src/ui/toolbar.ts), which doesn't change.
import { describe, expect, it } from 'vitest';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { levelNoteText } from '../../../src/ui/toolbar';
import { bundledLevelJson } from '../../support/level-by-id';

const DESCRIPTIONS = {
  'river-crossing': 'A 16 m river, shallow by the banks and deep in the middle.',
  'heavy-river': 'A 20 m river and a heavy truck. The river is shallow by the banks and deep in the middle.',
} as const;
const PRICE = 'Piers cost more in deeper water: $1,400, plus $500 for each metre of water. To buy a pier, ';
const note = (id: string) => levelNoteText(ALL_LEVELS.find((l) => l.id === id)!);

describe('AC-M20-38: what piers cost is said once', () => {
  for (const [id, description] of Object.entries(DESCRIPTIONS))
    it(`AC-M20-38: ${id}: the description, then the price, once`, () => {
      expect(bundledLevelJson(id).description).toBe(description);
      expect(note(id).startsWith(`${description} ${PRICE}`), note(id)).toBe(true);
    });

  it('AC-M20-38: on every level whose piers are priced by depth, the level note says it exactly once', () => {
    const byDepth = ALL_LEVELS.filter((l) => l.pierSlots?.some((s) => s.priced === 'depth'));
    expect(byDepth.map((l) => l.id), 'fixture check').toEqual(expect.arrayContaining(['river-crossing', 'heavy-river', 'stone-viaduct']));
    for (const l of byDepth) expect(note(l.id).match(/cost more in deeper water/gi), l.id).toHaveLength(1);
  });
});
