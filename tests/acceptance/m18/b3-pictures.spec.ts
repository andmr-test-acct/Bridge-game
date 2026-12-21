// M18b3 acceptance: the three drawings, rendered (AC-M18-47, browser half). No app is opened: each picture is drawn in a blank page
// at 200 x 120 and at 100 x 60 and its pixels are counted (a canvas drawImage of the SVG, so the browser's own renderer is used).
//
// Contract (AC-M18-47): a drawing isn't blank (the picture covers its frame and has outline-ink pixels and several colours) and has
// no pixel in the physics colours of the brief §1.1 that mean force: the red of the stress colours and the compression ramp
// (#e53935, #a50f15, #500005) and the blue of the tension ramp (#084594, #031946). "In" a colour is an RGB distance of at most 30; "outline-ink" pixels are within 90 of #1e1b2e (strokes are under a pixel wide at 100 x 60).
// (The pale ends of the ramps, #bdd7ee and #fcbba1, are left out: scenery sky and stone are legitimately that pale.)
// What is drawn: the three proposed pictures (tests/fixtures/m18/pictures-b3.json) and every picture in src/levels/world/*.json.
import { expect, test } from '@playwright/test';
import { PICTURE_IDS, proposed, shippedWorldRaw, cardOfRaw } from './support/m18b3-pictures';

const INK = [0x1e, 0x1b, 0x2e];
const PHYSICS = ['#e53935', '#a50f15', '#500005', '#084594', '#031946'];

async function stats(page: import('@playwright/test').Page, svg: string, w: number, h: number) {
  return page.evaluate(
    async ({ svg, w, h, ink, physics }) => {
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0, w, h);
      const px = ctx.getImageData(0, 0, w, h).data;
      const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      const phys = physics.map(rgb);
      const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      let drawn = 0;
      let inkPx = 0;
      let forcePx = 0;
      const colours = new Set<string>();
      for (let i = 0; i < px.length; i += 4) {
        if (px[i + 3] < 128) continue;
        drawn++;
        const p = [px[i], px[i + 1], px[i + 2]];
        if (dist(p, ink) <= 90) inkPx++;
        if (phys.some((q) => dist(p, q) <= 30)) forcePx++;
        colours.add(p.map((v) => v >> 4).join(','));
      }
      return { total: w * h, drawn, inkPx, forcePx, colours: colours.size };
    },
    { svg, w, h, ink: INK, physics: PHYSICS },
  );
}

const shipped = () =>
  Object.entries(shippedWorldRaw())
    .map(([id, raw]) => ({ id, picture: cardOfRaw(raw).picture }))
    .filter((p): p is { id: string; picture: string } => typeof p.picture === 'string');

for (const [w, h] of [[200, 120], [100, 60]] as const) {
  test(`AC-M18-47: at ${w} x ${h} each proposed drawing is not blank and has no pixel in a physics colour`, async ({ page }) => {
    await page.setContent('<!doctype html><html><body></body></html>');
    for (const id of PICTURE_IDS) {
      const s = await stats(page, proposed()[id].picture, w, h);
      expect(s.drawn / s.total, `${id}: it covers its frame`).toBeGreaterThan(0.9);
      expect(s.inkPx, `${id}: outline pixels`).toBeGreaterThan(s.total * 0.01);
      expect(s.colours, `${id}: several colours`).toBeGreaterThanOrEqual(5);
      expect(s.forcePx, `${id}: pixels in a physics colour`).toBe(0);
    }
  });

  test(`AC-M18-47: at ${w} x ${h} each shipped world picture (at least the Stone arch and the Stone viaduct) is not blank and has no pixel in a physics colour`, async ({ page }) => {
    await page.setContent('<!doctype html><html><body></body></html>');
    const list = shipped();
    expect(list.map((p) => p.id), 'the shipped levels have pictures').toEqual(expect.arrayContaining(['stone-arch', 'stone-viaduct']));
    for (const p of list) {
      const s = await stats(page, p.picture, w, h);
      expect(s.drawn / s.total, `${p.id}: it covers its frame`).toBeGreaterThan(0.9);
      expect(s.inkPx, `${p.id}: outline pixels`).toBeGreaterThan(s.total * 0.01);
      expect(s.colours, `${p.id}: several colours`).toBeGreaterThanOrEqual(5);
      expect(s.forcePx, `${p.id}: pixels in a physics colour`).toBe(0);
    }
  });
}
