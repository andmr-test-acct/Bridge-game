// M19b1 revision, 2026-12-22: the road-only wrong attempt on First crossing now gets mechanism / bare-road (AC-M19-12).
// M18a2 acceptance, the "unchanged" half of AC-M18-12: for road, wood, steel and cable every card and failure banner reads as
// it did before stone. Needs no pack code. The baseline (tests/fixtures/m18/diagnosis-baseline.json) was written from the code
// before stone existed, by tests/support/m18-cards.ts: the 15 M9 diagnosis fixtures and the M11 wrong attempts of the main
// levels except levels 9 and 10 (rule, variant, the card's four texts and the banner).
// This passes before and after the build; it is a guard, as "Main levels unchanged" says (AC-M18-10, AC-M18-12).
import { describe, expect, it } from 'vitest';
import { MATERIALS } from '../../../src/core/materials';
import { cardSnapshots, readBaseline } from '../../support/m18-cards';

describe('AC-M18-12: main-level text is unchanged', () => {
  it('AC-M18-12: the four main materials’ names are Road, Wood, Steel and Cable (capitalised IDs), so names from the table read as before', () => {
    const ids = ['road', 'wood', 'steel', 'cable'] as const;
    for (const id of ids) expect(MATERIALS[id].name).toBe(id.charAt(0).toUpperCase() + id.slice(1));
  });

  it('AC-M18-12: the M9 card fixtures and the main wrong attempts give today’s rule, variant, card text and banner', () => {
    const want = readBaseline();
    const got = cardSnapshots();
    expect(Object.keys(want).length, 'fixture check: 15 fixtures and 8 wrong attempts').toBe(23);
    expect(Object.keys(got)).toEqual(Object.keys(want));
    // M19b1 revision: a road on its own has its own card (AC-M19-12; its texts are tested in tests/acceptance/m19/road-cards.test.ts).
    const BARE = 'wrong/first-crossing'; // M19b1 revision
    expect([got[BARE].rule, got[BARE].variant, got[BARE].title]).toEqual(['mechanism', 'bare-road', 'Nothing is holding the road up']); // M19b1 revision
    expect(got[BARE].banner, BARE).toEqual(want[BARE].banner); // M19b1 revision
    for (const key of Object.keys(want).filter((k) => k !== BARE)) expect(got[key], key).toEqual(want[key]); // M19b1 revision
    // Fixture check: the baseline holds text that names a material, so the comparison can catch "Masonry"/"Stone"-style changes.
    const naming = Object.values(want).filter((s) => /\b(Road|Wood|Steel|Cable) member M\d+ failed/.test(s.what));
    expect(naming.length).toBeGreaterThan(5);
    expect(Object.values(want).some((s) => /\b(Wood|Steel|Cable) member/.test(s.banner ?? ''))).toBe(true);
  });
});
