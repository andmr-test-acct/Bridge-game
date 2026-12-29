import { describe, expect, it } from 'vitest';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { destinationOf, inSandbox, type Place } from '../../../src/game';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { levelTitle } from '../../../src/ui/level-title';
import { toolbarMaterials } from '../../../src/ui/toolbar';

const places: [Place, ReturnType<typeof destinationOf>, boolean][] = [
  [{ kind: 'level', index: 0 }, { store: 'campaign', levelId: 'some-level' }, false],
  [{ kind: 'sandbox' }, { store: 'legacy-sandbox' }, true],
  [{ kind: 'sandbox-save', saveId: 's2' }, { store: 'sandbox', saveId: 's2' }, true],
  [{ kind: 'custom' }, null, false],
];

describe('each kind of place (M22)', () => {
  for (const [place, destination, sandbox] of places) {
    it(`${place.kind}: where it saves, and whether it's the sandbox`, () => {
      expect(destinationOf(place, 'some-level')).toEqual(destination);
      expect(inSandbox(place)).toBe(sandbox);
    });
  }

  it('a sandbox save shows its own name alone as the title', () => {
    expect(levelTitle({ kind: 'sandbox-save', saveId: 's1' }, { ...DEFAULT_LEVEL, name: 'My bridge' }, ALL_LEVELS)).toBe('My bridge');
  });

  it('a sandbox save shows the materials its copy has, in table order; other places are unchanged', () => {
    const materials = ['masonry', 'road', 'wood', 'steel', 'cable'] as const;
    expect(toolbarMaterials({ id: 'sandbox:s1', materials: [...materials] })).toEqual(['road', 'wood', 'steel', 'cable', 'masonry']);
    // Revised 2026-12-29 (S14): the free build's own materials now include Stone (tests/acceptance/s14), so this only pins the four it lists
    expect(toolbarMaterials({ id: 'sandbox', materials: materials.slice(1) })).toEqual(['road', 'wood', 'steel', 'cable']);
  });
});
