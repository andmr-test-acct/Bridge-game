// M16b acceptance, the logic half of AC-M16-10: you can see the riverbed, and a pier reaching down to it.
//
// Contract (docs/acceptance/M16-pier-placement.md, AC-M16-10; tests/support/hook-m16.ts):
//   src/render/scenery.ts   sceneryOf(...).floor.bedFacets (only on a level with a riverbed, as `riverbed` is): one entry per stretch
//     of the riverbed line, left to right, { x0, x1 (the stretch's end points' x), colour '#rrggbb' }. The colours are the mood's
//     floor.bed, alternately up to 8% lighter and darker, and none is within CIEDE2000 15 of the highlight colours #ffd54f and
//     #ffb300 or the selection outline (SELECTION_COLOUR). The scenery draws them (drawScenery) from the line down to the bottom of the view.
//   sceneryOf(...).props: each reed's foot (box.minY) is at the bed's height at its x, within 0.1 m.
//   src/render/design-renderer.ts drawDesign: after a pier, the water is drawn again over its part below the line at 60% opacity
//     (globalAlpha 0.6), and the tags (fillText) come after it. The tag's second line is its own fillText: "1.5 m of water".
//   src/render/solution-overlay.ts: the see-through piers run from their top to the bed (today's behaviour; kept).
import { describe, expect, it } from 'vitest';
import { deltaE2000 } from '../../../src/render/looks';
import { drawDesign } from '../../../src/render/design-renderer';
import { sceneryOf } from '../../../src/render/scenery';
import { drawOverlayPiers } from '../../../src/render/solution-overlay';
import { SELECTION_COLOUR } from '../../../src/render/structure';
import { recordingContext } from '../../support/fake-canvas';
import type { BedFacet } from '../../support/hook-m16';
import { bedAt, cameraFor, gameOn, river, type RiverId } from './support/m16b';

const RIVERS: RiverId[] = ['river-crossing', 'heavy-river'];
const OPTS = { look: 'build', clock: 0, reducedMotion: false, gridSize: 1, coarsePointer: false } as const;
const sceneOf = (id: RiverId) => sceneryOf(river(id), cameraFor(id, 'laptop'), OPTS);
const facetsOf = (id: RiverId): BedFacet[] => ((sceneOf(id).floor as unknown as { bedFacets?: BedFacet[] }).bedFacets ?? []);
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luma = (hex: string) => {
  const [r, g, b] = channels(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b;
};
/** The most a colour may move for "up to 8% lighter or darker": 8% of the way to white, or to black (a channel of rounding). */
const within8 = (colour: string, bed: string) =>
  channels(colour).every((c, i) => {
    const b = channels(bed)[i];
    return c >= b * 0.92 - 1 && c <= b + (255 - b) * 0.08 + 1;
  });

describe('AC-M16-10: the bed is drawn as flat facets, one per stretch of the line', () => {
  for (const id of RIVERS) {
    it(`AC-M16-10: ${id}: one facet per stretch, left to right, in the mood's bed colour, alternately lighter and darker by up to 8%`, () => {
      const level = river(id);
      const points = level.riverbed!.points;
      const facets = facetsOf(id);
      const bed = sceneOf(id).floor.bed;
      expect(facets.map((f) => [f.x0, f.x1]), 'one facet for each stretch between two points').toEqual(points.slice(1).map((p, i) => [points[i].x, p.x]));
      for (const f of facets) {
        expect(f.colour, `${id}: a #rrggbb colour`).toMatch(/^#[0-9a-f]{6}$/);
        expect(within8(f.colour, bed), `${id}: ${f.colour} is within 8% of ${bed}`).toBe(true);
      }
      const signs = facets.map((f) => Math.sign(Math.round(luma(f.colour) - luma(bed))));
      expect(signs, `${id}: some facets lighter and some darker than ${bed}`).toEqual(expect.arrayContaining([1, -1]));
      for (let i = 1; i < signs.length; i++) expect(signs[i], `${id}: facet ${i + 1} is the other way from facet ${i}`).toBe(-signs[i - 1]);
    });

    it(`AC-M16-10: ${id}: no facet is within ΔE2000 15 of #ffd54f, #ffb300 or the selection outline`, () => {
      // Probed 2026-12-16 (writer, M16b): River crossing's mood (river-morning) has bed #e2b66b, which is ΔE2000 11.1 from #ffd54f and
      // 10.2 from #ffb300 before any shading (10.9 to 14.6 with it). With "in the mood's floor.bed colour" this can't pass on River crossing
      // as written: see the report's question 1. Heavy river (river-dusk, #a07a60) is 25.9 to 35.5 away.
      const facets = facetsOf(id);
      expect(facets.length, 'fixture check: the facets exist').toBeGreaterThan(0);
      for (const f of facets)
        for (const hi of ['#ffd54f', '#ffb300', SELECTION_COLOUR]) expect(deltaE2000(f.colour, hi), `${id}: ${f.colour} against ${hi}`).toBeGreaterThanOrEqual(15);
    });

    it(`AC-M16-10: ${id}: the floor keeps AC-M16-02's numbers (bed 8.4 m below the road, line 4.4 m) and now carries the facets`, () => {
      const s = sceneOf(id);
      expect([s.floor.y, s.floor.lineY]).toEqual([-8.4, -4.4]);
      expect('bedFacets' in s.floor).toBe(true);
    });
  }

  it('AC-M16-10: a level without a riverbed has no facets (First crossing’s scenery is as before)', async () => {
    const { LEVELS } = await import('../../../src/levels');
    const first = LEVELS[0];
    expect(first.riverbed, 'fixture check: no riverbed').toBeUndefined();
    const s = sceneryOf(first, cameraFor('river-crossing', 'laptop'), OPTS);
    expect('bedFacets' in s.floor).toBe(false);
  });
});

describe('AC-M16-10: the reeds stand on the bed', () => {
  for (const id of RIVERS) {
    it(`AC-M16-10: ${id}: each reed's foot is at the bed's height at its x, within 0.1 m`, () => {
      const level = river(id);
      const reeds = sceneOf(id).props.filter((p) => p.kind === 'reeds');
      expect(reeds.length, 'fixture check: the mood has reeds, and some fit beside the build area').toBeGreaterThanOrEqual(1);
      for (const r of reeds) {
        const near = [r.box.minX, (r.box.minX + r.box.maxX) / 2, r.box.maxX].map((x) => Math.abs(r.box.minY - bedAt(level, x)));
        expect(Math.min(...near), `${id}: reed at x ${r.box.minX}: foot ${r.box.minY}, bed ${bedAt(level, r.box.minX)}`).toBeLessThanOrEqual(0.1);
        expect(r.box.maxY, `${id}: the reed is taller than the foot`).toBeGreaterThan(r.box.minY);
      }
    });
  }
});

describe('AC-M16-10: the water is drawn again over each pier, then the tag', () => {
  it('AC-M16-10: River crossing with the three slots as ghosts: ghost body (alpha 0.35), then the water at 0.6, then the tag texts, including each "… of water" line', () => {
    const id: RiverId = 'river-crossing';
    const game = gameOn(id);
    const { ctx, calls } = recordingContext();
    drawDesign(ctx, cameraFor(id, 'laptop'), game);
    const idx = (pred: (c: (typeof calls)[number]) => boolean) => calls.flatMap((c, i) => (pred(c) ? [i] : []));
    const ghost = idx((c) => c.op === 'set:globalAlpha' && c.args[0] === 0.35);
    const water = idx((c) => c.op === 'set:globalAlpha' && c.args[0] === 0.6);
    const texts = idx((c) => c.op === 'fillText' && typeof c.args[0] === 'string' && (c.args[0].startsWith('Buy $') || c.args[0].endsWith('of water'))); // M23 revision (AC-M23-07)
    expect(ghost.length, 'fixture check: three ghost piers').toBe(3);
    expect(water.length, 'the water is drawn over each of the three piers').toBeGreaterThanOrEqual(3);
    expect(Math.min(...ghost), 'the pier first').toBeLessThan(Math.min(...water));
    expect(Math.min(...water), 'the water before the first tag').toBeLessThan(Math.min(...texts));
    const said = calls.filter((c) => c.op === 'fillText').map((c) => c.args[0]);
    expect(said.filter((t) => t === '4 m of water' || t === '1.5 m of water').sort(), 'each tag has its second line').toEqual(['1.5 m of water', '1.5 m of water', '4 m of water']);
    expect(said.filter((t) => typeof t === 'string' && t.startsWith('Buy $')).sort()).toEqual(['Buy $2,150', 'Buy $2,150', 'Buy $3,400']); // M23 revision
  });

  it('AC-M16-10: a bought pier is drawn too, its water over it, and its slot’s tag lines are gone', () => {
    const id: RiverId = 'river-crossing';
    const game = gameOn(id);
    game.editor.buyPier('P1');
    const { ctx, calls } = recordingContext();
    drawDesign(ctx, cameraFor(id, 'laptop'), game);
    expect(calls.filter((c) => c.op === 'set:globalAlpha' && c.args[0] === 0.6).length, 'the water over the bought pier and over each ghost').toBeGreaterThanOrEqual(3);
    const said = calls.filter((c) => c.op === 'fillText').map((c) => c.args[0]);
    expect(said, 'P1 is bought: its tag lines are gone').not.toContain('Buy $3,400'); // M23 revision
    expect(said).not.toContain('4 m of water');
    expect(said, 'P2 and P3 are still for sale').toContain('1.5 m of water');
  });
});

describe('AC-M16-10 / AC-M16-14: the guide’s see-through pier runs down to the bed', () => {
  it('AC-M16-10: on Heavy river, P2’s see-through pier is drawn from its top to the bed, 1.4 m below the build area (passes before M16b: the slot’s bottom is already the bed)', async () => {
    const id: RiverId = 'heavy-river';
    const game = gameOn(id);
    const camera = cameraFor(id, 'ipad');
    const slot = river(id).pierSlots!.find((s) => s.id === 'P2')!;
    const { ctx, calls } = recordingContext();
    drawOverlayPiers(ctx, camera, game, { kind: 'full', members: [], joints: [], piers: ['P2'], anchors: [] });
    const rect = calls.find((c) => c.op === 'fillRect')!;
    const [, y, , h] = rect.args as number[];
    expect(Math.abs(y - camera.worldToScreen({ x: slot.x, y: slot.y }).y)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(y + h - camera.worldToScreen({ x: slot.x, y: bedAt(river(id), slot.x) }).y)).toBeLessThanOrEqual(0.5);
  });
});
