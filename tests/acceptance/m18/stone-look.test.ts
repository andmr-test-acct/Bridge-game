// M18a2 acceptance, the logic half of AC-M18-11: stone's look and its guide colour.
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18a2) "Looks"; AC-M18-11), src/render/looks.ts:
//   MATERIAL_LOOKS.masonry = { fill: '#c2b49c', details: { mortar: '#7a6a55', highlight: '#d8ccb6' }, widthM: 0.30, minPx: 5.5,
//     capPx: 18 (a target, check in play-test), pattern: 'mortar' }; memberWidthPx and memberPickPx work for it as for every
//   material; guideColour('masonry') is its fill, and its contrast against the guide outline #111827 is at least 3.0:1 (8.70:1).
import { describe, expect, it } from 'vitest';
import { MATERIALS } from '../../../src/core/materials';
import { contrastRatio, guideColour, INK, MATERIAL_LOOKS, MEMBER_SCALE, memberPickPx, memberWidthPx, OUTLINE_PX } from '../../../src/render/looks';
import { GUIDE_OUTLINE } from '../../../src/render/solution-overlay';
import { snapRadii } from '../../../src/ui/builder';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ZOOMS = [5, 17.8, 50, 61.4, 100, 400];

describe('AC-M18-11: stone’s look', () => {
  it('AC-M18-11: MATERIAL_LOOKS.masonry: fill #c2b49c, mortar #7a6a55 and highlight #d8ccb6, 0.30 m wide, at least 5.5 px, the "mortar" pattern; the cap is a sensible target', () => {
    const l = MATERIAL_LOOKS.masonry;
    expect(l.fill.toLowerCase()).toBe('#c2b49c');
    expect(Object.fromEntries(Object.entries<string>(l.details).map(([k, v]) => [k, v.toLowerCase()]))).toEqual({ mortar: '#7a6a55', highlight: '#d8ccb6' });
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

  it('AC-M18-11: the guide colour (hint 4’s overlay) is stone’s fill, and its contrast against the guide outline #111827 is at least 3.0:1 (computed 8.70:1; against the ink 8.23:1)', () => {
    expect(guideColour('masonry').toLowerCase()).toBe('#c2b49c');
    expect(GUIDE_OUTLINE).toBe('#111827');
    const ratio = contrastRatio(guideColour('masonry'), GUIDE_OUTLINE);
    expect(ratio).toBeGreaterThanOrEqual(3);
    expect(Math.abs(ratio - 8.7)).toBeLessThan(0.006);
    expect(Math.abs(contrastRatio(guideColour('masonry'), INK) - 8.23)).toBeLessThan(0.006);
    // The four main guide colours are unchanged (AC-M14-08).
    expect(guideColour('road')).toBe('#7a8090');
    for (const m of ['wood', 'steel', 'cable'] as const) expect(guideColour(m)).toBe(MATERIAL_LOOKS[m].fill);
  });
});
