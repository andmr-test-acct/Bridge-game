// M28 slice B, the logic (criteria in docs/acceptance/M28-discover-bridges.md).
// Contract: the three drawings are copied to src/render/backdrops/ under the same names.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('M28 slice B', () => {
  it('AC-M28-11: the three drawings in the game are the designed files, byte for byte', () => {
    for (const name of ['brooklyn.svg', 'brooklyn-towers.svg', 'sea-link.svg']) {
      const used = `src/render/backdrops/${name}`;
      expect(fs.existsSync(used), used).toBe(true);
      expect(fs.readFileSync(used).equals(fs.readFileSync(`docs/design/b065/${name}`)), `${name} unchanged`).toBe(true);
    }
  });
});
