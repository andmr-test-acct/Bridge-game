// M18a2 acceptance, the logic half of AC-M18-11: stone's look and its guide colour.
//
// Revised 2026-12-19 (the user chose Direction B and the cream guide; docs/design/m18a2-stone-look.md §6): the numbers below were
//   fill #c2b49c, mortar #7a6a55, highlight #d8ccb6, guide = the fill (8.70:1 against the outline, 8.23:1 against the ink). Changed lines end "// M18a2 revision".
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a2) "Looks"; AC-M18-11), src/render/looks.ts:
//   MATERIAL_LOOKS.masonry = { fill: '#aca69c', details: { mortar: '#3d3830', highlight: '#c9c4ba', dark: '#948e84' }, widthM: 0.30, minPx: 5.5, // M18a2 revision
//     capPx: 18 (a target, check in play-test), pattern: 'mortar' }; memberWidthPx and memberPickPx work for it as for every
//   material; guideColour('masonry') is the cream #f6f0e2, and its contrast against the guide outline #111827 is at least 3.0:1 (15.61:1). // M18a2 revision
import { describe, expect, it } from 'vitest';
import { MATERIALS } from '../../../src/core/materials';
import { contrastRatio, guideColour, INK, MATERIAL_LOOKS, MEMBER_SCALE, memberPickPx, memberWidthPx, OUTLINE_PX } from '../../../src/render/looks';
import { GUIDE_OUTLINE } from '../../../src/render/solution-overlay';
import { snapRadii } from '../../../src/ui/builder';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ZOOMS = [5, 17.8, 50, 61.4, 100, 400];

describe('AC-M18-11: stone’s look', () => {
  it('AC-M18-11: MATERIAL_LOOKS.masonry: fill #aca69c, mortar #3d3830, highlight #c9c4ba and dark #948e84, 0.30 m wide, at least 5.5 px, the "mortar" pattern; the cap is a sensible target', () => {
    const l = MATERIAL_LOOKS.masonry;
    expect(l.fill.toLowerCase()).toBe('#aca69c'); // M18a2 revision
    expect(Object.fromEntries(Object.entries<string>(l.details).map(([k, v]) => [k, v.toLowerCase()]))).toEqual({ mortar: '#3d3830', highlight: '#c9c4ba', dark: '#948e84' }); // M18a2 revision
    expect([l.widthM, l.minPx, l.pattern]).toEqual([0.3, 5.5, 'mortar']);
    expect(l.capPx, 'capPx 18 is a target (check in play-test)').toBeGreaterThanOrEqual(l.minPx);
    expect(l.capPx).toBeLessThanOrEqual(MATERIAL_LOOKS.road.capPx);
    expect(MATERIALS.masonry.colour, 'the table’s colour is the look’s fill (AC-M14-01)').toBe(l.fill);
    expect([INK, OUTLINE_PX, MEMBER_SCALE], 'the M14 constants are as before').toEqual(['#1e1b2e', 2.5, 1.15]);
  });

  it('AC-M18-11: stone’s width is clamp(0.30 × 1.15 × zoom, min, cap) to within 0.01 px at every zoom; its pick radius is 20 px for touch and the usual formula for a mouse', () => {
    const l = MATERIAL_LOOKS.masonry;
    for (const z of ZOOMS) {
      expect(Math.abs(memberWidthPx('masonry', z) - clamp(l.widthM * MEMBER_SCALE * z, l.minPx, l.capPx)), `width at ${z}`).toBeLessThan(0.01);
      expect(memberPickPx('masonry', z, 'touch'), `touch at ${z}`).toBe(20);
      expect(memberPickPx('masonry', z, 'mouse'), `mouse at ${z}`).toBeCloseTo(Math.max(snapRadii('mouse').member, (memberWidthPx('masonry', z) + OUTLINE_PX * 2) / 2), 9);
    }
  });

  it('AC-M18-11: the guide colour (hint 3 and 4’s overlay) is the cream #f6f0e2, not stone’s fill, and its contrast against the guide outline #111827 is at least 3.0:1 (computed 15.61:1)', () => {
    expect(guideColour('masonry').toLowerCase()).toBe('#f6f0e2'); // M18a2 revision
    expect(guideColour('masonry'), 'the second exception: not the fill').not.toBe(MATERIAL_LOOKS.masonry.fill); // M18a2 revision
    expect(GUIDE_OUTLINE).toBe('#111827');
    const ratio = contrastRatio(guideColour('masonry'), GUIDE_OUTLINE);
    expect(ratio).toBeGreaterThanOrEqual(3);
    expect(Math.abs(ratio - 15.61)).toBeLessThan(0.006); // M18a2 revision
    expect(Math.abs(contrastRatio(MATERIAL_LOOKS.masonry.fill, '#111827') - 7.34), 'the light tint against the ink').toBeLessThan(0.006); // M18a2 revision
    expect(Math.abs(contrastRatio(MATERIAL_LOOKS.masonry.details.dark, '#111827') - 5.46), 'the dark tint against the ink').toBeLessThan(0.006); // M18a2 revision
    // The four main guide colours are unchanged (AC-M14-08).
    expect(guideColour('road')).toBe('#7a8090');
    for (const m of ['wood', 'steel', 'cable'] as const) expect(guideColour(m)).toBe(MATERIAL_LOOKS[m].fill);
  });
});
