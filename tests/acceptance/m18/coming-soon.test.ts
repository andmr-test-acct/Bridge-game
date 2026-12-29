// How many "Coming soon" cards there are (AC-M18-61): enough to make ten, whatever the pack holds.
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { describe, expect, it } from 'vitest';
import { comingSoon } from '../../../src/levels/packs';

describe('AC-M18-61: the bridges still to come', () => {
  it('AC-M18-61: seven shipped bridges leave three placeholders', () => { // M18d1 revision
    expect(comingSoon('world', WORLD_LEVEL_JSON.length)).toEqual([8, 9, 10]); // M18d1 revision
  });
  it('AC-M18-61: numbered on from the real ones up to ten, in Bridges of the world only; none at ten or more', () => {
    expect(comingSoon('world', 3)).toEqual([4, 5, 6, 7, 8, 9, 10]);
    expect(comingSoon('world', 6)).toEqual([7, 8, 9, 10]);
    expect(comingSoon('world', 9)).toEqual([10]);
    expect(comingSoon('world', 10)).toEqual([]);
    expect(comingSoon('world', 11)).toEqual([]);
    expect(comingSoon('main', 3)).toEqual([]);
  });
});
