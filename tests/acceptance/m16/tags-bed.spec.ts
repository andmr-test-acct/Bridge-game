// M16b acceptance, the browser halves of AC-M16-09 (tags at both viewports) and AC-M16-10 (the camera guard, the bed and the
// underwater pixel). Plays the BUNDLED (new) rivers, default camera. Fake clock (useTestBuild).
//
// Contract (tests/support/hook-m16.ts): getDrawnStructure().piers[i] has depthTag, tagBox, box and water; getScenery().floor has
// `y` (the bed's lowest point) and `bed` (the mood's bed colour) and `water` ({ surface, deep, foam }).
// Viewports: 1024 x 768 at DPR 2 (iPad landscape, touch) and 1280 x 800 (the laptop). CSS px throughout.
//
// Measured 2026-12-16 on the M16a build (writer): see the report. Heavy river's second row on the iPad is the tight place: P3 and
// P4 are 103.0 px apart, and the tag's widest line ("2.5 m of water") is 98.7 px of text in this suite's font (DejaVu Sans, tests/support/fonts.conf) + 12 px
// of padding = 110.7 px. The criterion's estimate used a narrower font (96 px). The overlap test below is the criterion as written.
import { expect, test, type Page } from '@playwright/test';
import { SCENE_CANVAS } from '../../support/hook';
import { useTestBuild } from '../../support/game';
import { boxesOverlap, drawnPiers, type DrawnPierM16 } from '../../support/hook-m16';
import { LAPTOP } from '../../support/hook-m13';
import { scenery } from '../../support/hook-m14c';
import { useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { nextFrame } from '../../support/help';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
const RIVERS = ['river-crossing', 'heavy-river'] as const;
const VIEWS = [
  { name: 'iPad 1024 x 768', size: IPAD_LANDSCAPE },
  { name: 'laptop 1280 x 800', size: LAPTOP },
] as const;

async function tagReport(page: Page): Promise<{ piers: DrawnPierM16[]; width: number; height: number; line: number }> {
  await nextFrame(page);
  const piers = await drawnPiers(page);
  const s = await scenery(page);
  const line = await page.evaluate((y) => window.__bridgeTest!.worldToScreen({ x: 0, y }).y, s.floor.lineY);
  const { width, height } = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
  return { piers, width, height, line };
}

for (const view of VIEWS) {
  test.describe(`AC-M16-09 and 10 at ${view.name}`, () => {
    if (view.size === IPAD_LANDSCAPE) test.use(IPAD);

    test(`AC-M16-09: ${view.name}, default camera: each river's tags have both lines, none overlaps another, each is fully on screen; River crossing's are in one row, Heavy river's staggered`, async ({ page }) => {
      for (const id of RIVERS) {
        await openAt(page, build.url(), view.size, id);
        const { piers, width, height, line } = await tagReport(page);
        const where = `${view.name} ${id}`;
        expect(piers.length, `${where}: fixture check: the slots are drawn`).toBe(id === 'river-crossing' ? 3 : 5);
        for (const p of piers) {
          expect(p.depthTag, `${where} ${p.id}: the second line`).toMatch(/^\d(\.\d)? m of water$/);
          expect(p.tag, `${where} ${p.id}: the first line`).toMatch(/^Buy \$\d,\d{3}$/); // M23 revision (AC-M23-07)
          const b = p.tagBox!;
          expect(b, `${where} ${p.id}: a tag box`).toBeTruthy();
          expect(b.x, `${where} ${p.id}: left edge on screen`).toBeGreaterThanOrEqual(0);
          expect(b.y, `${where} ${p.id}: top on screen`).toBeGreaterThanOrEqual(0);
          expect(b.x + b.w, `${where} ${p.id}: right edge on screen`).toBeLessThanOrEqual(width);
          expect(b.y + b.h, `${where} ${p.id}: bottom on screen`).toBeLessThanOrEqual(height);
          expect(Math.abs(b.y - (line + 6) - (Math.round((b.y - line - 6) / 40) * 40)), `${where} ${p.id}: in a row 6 px below the line, or 40 px lower`).toBeLessThanOrEqual(0.5);
        }
        for (let i = 0; i < piers.length; i++)
          for (let j = i + 1; j < piers.length; j++)
            expect(boxesOverlap(piers[i].tagBox!, piers[j].tagBox!), `${where}: the tags of ${piers[i].id} and ${piers[j].id} don't overlap: ${JSON.stringify(piers[i].tagBox)} ${JSON.stringify(piers[j].tagBox)}`).toBe(false);
        const rows = new Set(piers.map((p) => Math.round((p.tagBox!.y - line - 6) / 40)));
        if (id === 'river-crossing') expect([...rows], `${where}: one row`).toEqual([0]);
        else expect([...rows].sort(), `${where}: two rows`).toEqual([0, 1]);
      }
    });

    test(`AC-M16-10: ${view.name}, default camera: the bed's deepest point is on screen with at least 12 px below it, on both rivers`, async ({ page }) => {
      for (const id of RIVERS) {
        await openAt(page, build.url(), view.size, id);
        await nextFrame(page);
        const s = await scenery(page);
        expect(s.floor.y, `${id}: fixture check: the deepest point is 8.4 m below the road`).toBe(-8.4);
        const deepest = await page.evaluate((y) => window.__bridgeTest!.worldToScreen({ x: 0, y }).y, s.floor.y);
        const height = await page.evaluate(() => innerHeight);
        expect(deepest, `${view.name} ${id}: the deepest point at ${deepest.toFixed(1)} of ${height}`).toBeLessThanOrEqual(height - 12);
        expect(deepest, 'on screen').toBeGreaterThan(0);
      }
    });
  });
}

test.describe('AC-M16-10: the water, the bed and a bought pier (pixels)', () => {
  type Rgb = [number, number, number];
  const hex = (c: string): Rgb => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as Rgb;
  const close = (a: Rgb, b: Rgb, per: number) => a.every((v, i) => Math.abs(v - b[i]) <= per);
  const dist = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const pixelAt = (page: Page, p: { x: number; y: number }) =>
    page.evaluate(
      ([sel, x, y]) => {
        const c = document.querySelector<HTMLCanvasElement>(sel as string)!;
        const k = (Math.round((y as number) * (c.height / innerHeight)) * c.width + Math.round((x as number) * (c.width / innerWidth))) * 4;
        const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
        return [d[k], d[k + 1], d[k + 2]] as Rgb;
      },
      [SCENE_CANVAS, p.x, p.y] as const,
    );
  const screenOf = (page: Page, p: { x: number; y: number }) => page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), p);

  test('AC-M16-10: on Heavy river with P1 bought, the pixel at its centre 0.5 m below the line is not concrete (#cbc5bd) and not the water 1 m to its side, to within 10 per channel', async ({ page }) => {
    await openAt(page, build.url(), LAPTOP, 'heavy-river');
    await useDesign(page, { schemaVersion: 1, joints: [], members: [], piers: ['P1'] });
    await nextFrame(page);
    const s = await scenery(page);
    const level = await page.evaluate(() => window.__bridgeTest!.getLevel());
    const p1 = level.pierSlots.find((q) => q.id === 'P1')!;
    expect(p1.bought, 'fixture check: P1 is bought').toBe(true);
    const at = await screenOf(page, { x: p1.x, y: s.floor.lineY - 0.5 });
    const side = await screenOf(page, { x: p1.x + 1, y: s.floor.lineY - 0.5 });
    const pier = await pixelAt(page, at);
    const water = await pixelAt(page, side);
    expect(close(pier, hex('#cbc5bd'), 10), `the pier pixel ${pier} is not concrete #cbc5bd (it is under 60% water)`).toBe(false);
    expect(close(pier, water, 10), `the pier pixel ${pier} differs from the water ${water} beside it`).toBe(false);
    // Fixture check: the pier is there at all: above the line the concrete shows plainly.
    const above = await pixelAt(page, await screenOf(page, { x: p1.x, y: s.floor.lineY + 1 }));
    expect(close(above, hex('#cbc5bd'), 40), `fixture check: above the water the pier is concrete: ${above}`).toBe(true);
  });

  test('AC-M16-10: the water fills from the line down to the bed, and the bed shows under it: on Heavy river in the middle of the first stretch, above the bed is water and below it the bed', async ({ page }) => {
    await openAt(page, build.url(), LAPTOP, 'heavy-river');
    await nextFrame(page);
    const s = await scenery(page);
    const bedY = -5.2; // the first stretch, (0, -5) to (6, -5.4), at x = 3
    expect((s.floor as unknown as { riverbed?: { x: number; y: number }[] }).riverbed?.[0], 'fixture check: the scenery reports the riverbed').toEqual({ x: 0, y: -5 });
    const bed = hex(s.floor.bed);
    const surface = hex(s.floor.water!.surface);
    const deep = hex(s.floor.water!.deep);
    const inWater = await pixelAt(page, await screenOf(page, { x: 3, y: bedY + 0.4 }));
    const underBed = await pixelAt(page, await screenOf(page, { x: 3, y: bedY - 0.4 }));
    expect(Math.min(dist(inWater, surface), dist(inWater, deep)), `0.4 m above the bed (${inWater}) is water, not bed ${bed}`).toBeLessThan(dist(inWater, bed));
    expect(dist(underBed, bed), `0.4 m below the bed (${underBed}) is the bed ${bed}, nearer than the water`).toBeLessThan(Math.min(dist(underBed, surface), dist(underBed, deep)));
  });
});
