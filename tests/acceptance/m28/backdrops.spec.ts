// M28 slice B on screen (criteria in docs/acceptance/M28-discover-bridges.md).
// Contract the build must provide:
// - getScenery().backdrop: 'sydney' | 'brooklyn' | 'sea-link' on a Discover bridge, absent elsewhere; `harbour` is gone.
//   On Brooklyn and the Sea Link, getScenery().sun is null and `clouds` and `props` are empty.
// - The drawings are drawn on the main canvas, each loaded as an image (an <img> or `new Image()` source holding the SVG).
// - 50 drawing units are 1 m; drawing (400, 700) is world (0, 0), except sea-link.svg, where world (0, 0) is (450, 600)
//   (Revised 2026-12-30 (play-test): the Mumbai drawing sits 2 m lower and 1 m left).
// The colour checks compare the game's canvas with the designed SVGs, rendered here by the same browser at that scale.
import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { requireBuild } from '../../support/builds';
import { byTestId, design, editor, placeMember, useTestBuild } from '../../support/game';
import { scenery as sceneryInfo, type SceneryHook } from '../../support/hook-m14c';
import { openApp, runTest, screen, startLevel } from '../../support/loop';
import { expectWithinSizeLimit } from '../../support/size';

const build = useTestBuild();
const SIZE = { width: 1366, height: 768 };
type Point = [x: number, y: number];
type Id = 'brooklyn' | 'sea-link';
/** The top of each drawing's sky, and the foot of both drawings' water, as the SVGs give them. */
const DEEP_WATER = [0x34, 0x36, 0x6a];
const BRIDGES = [
  { id: 'brooklyn', name: 'Brooklyn Bridge', width: 32, stress: 42, towers: true, left: 400, road: 700, sky: [0x50, 0x8a, 0xc2] },
  { id: 'sea-link', name: 'Bandra-Worli Sea Link', width: 28, stress: 54, towers: false, left: 450, road: 600, sky: [0x78, 0x64, 0x93] }, // Revised 2026-12-30 (play-test): stress and placing
] as const;

async function toBridge(page: Page, name: string) {
  await openApp(page, build.url());
  await byTestId(page, 'menu-discover').click();
  await byTestId(page, 'discover-splash-close').click();
  await byTestId(page, 'discover-card').filter({ hasText: name }).click();
  await expect.poll(() => screen(page)).toBe('build');
}
/** getScenery() as M28 extends it. */
const scenery = async (page: Page) => (await sceneryInfo(page)) as unknown as { backdrop?: string; harbour?: boolean; sun: unknown; clouds: unknown[]; props: unknown[] };

const svg = (name: string) => fs.readFileSync(`docs/design/b065/${name}.svg`, 'utf8');

/** The designed drawing over x -800 to 3200, y -800 to 1300 (drawing units), kept on the page; Brooklyn's towers on top. */
async function loadReference(page: Page, id: Id) {
  await page.evaluate(async ({ back, towers, left, road }) => {
    const image = async (text: string, x: number, y: number, w: number, h: number) => {
      const root = /<svg[^>]*>/.exec(text)![0];
      const wide = root.replace(/\s(width|height|viewBox)="[^"]*"/g, '').replace('<svg', `<svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"`);
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text.replace(root, wide));
      await img.decode();
      return img;
    };
    const canvas = document.createElement('canvas');
    canvas.width = 4000;
    canvas.height = 2100;
    const c = canvas.getContext('2d', { willReadFrequently: true })!;
    c.drawImage(await image(back, -800, -800, 4000, 2100), 0, 0);
    if (towers) c.drawImage(await image(towers, 0, 0, 2400, 1300), 800, 800);
    Object.assign(window, { __ref: c, __left: left, __road: road });
  }, { back: svg(id), towers: id === 'brooklyn' ? svg('brooklyn-towers') : null, left: BRIDGES.find((b) => b.id === id)!.left, road: BRIDGES.find((b) => b.id === id)!.road });
}

/** For each world point: the game's colour, the drawing's there, whether it's flat within 0.1 m, and whether an edge is near. */
const sample = (page: Page, points: Point[]) =>
  page.evaluate((points) => {
    (window.__bridgeTest as unknown as SceneryHook).getScenery(); // draws a camera change that no frame has drawn yet
    const { __ref: ref, __left: left, __road: road } = window as unknown as { __ref: CanvasRenderingContext2D; __left: number; __road: number };
    const canvas = document.querySelector('canvas#game, canvas') as HTMLCanvasElement;
    const box = canvas.getBoundingClientRect();
    const k = canvas.width / box.width;
    const game = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
    const far = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
    return points.map(([x, y]) => {
      const at = window.__bridgeTest!.worldToScreen({ x, y });
      const px = Math.round((at.x - box.left) * k);
      const py = Math.round((at.y - box.top) * k);
      if (px < 0 || py < 0 || px >= canvas.width || py >= canvas.height) return null;
      const o = (py * canvas.width + px) * 4;
      const [u, v] = [left + 50 * x + 800, road - 50 * y + 800]; // Revised 2026-12-30 (play-test)
      const refAt = (du: number, dv: number) => [...ref.getImageData(Math.round(u + du), Math.round(v + dv), 1, 1).data];
      const here = refAt(0, 0);
      const around = (d: number) => [[-d, 0], [d, 0], [0, -d], [0, d], [-d, -d], [d, d], [-d, d], [d, -d]].map(([a, b]) => far(refAt(a, b), here));
      return {
        game: [...game.data.slice(o, o + 4)],
        drawing: here,
        // At least a screen pixel each way, however far out you are (Revised 2026-12-30 (play-test)).
        flat: around(Math.max(5, Math.ceil(50 / window.__bridgeTest!.getCamera().zoom))).every((d) => d <= 10),
        nearEdge: around(18).some((d) => d > 30),
        /** The drawing 0.3 m to each side of where it should be. */
        shifted: [[-15, 0], [15, 0], [0, -15], [0, 15]].map(([a, b]) => refAt(a, b)),
      };
    });
  }, points);

const grid = (x0: number, x1: number, y0: number, y1: number): Point[] => {
  const out: Point[] = [];
  for (let x = x0; x <= x1; x += 0.23) for (let y = y0; y <= y1; y += 0.23) out.push([x, y]);
  return out;
};
const apart = (a: readonly number[], b: readonly number[]) => Math.max(...[0, 1, 2].map((i) => Math.abs(a[i] - b[i])));

/** Open water below the bridge and the sky beyond both ends: flat spots beside an edge of the drawing show its placing. */
async function expectDrawingInPlace(page: Page, b: (typeof BRIDGES)[number], what: string, atLeast: number) {
  const W = b.width;
  const clear = ([x, y]: Point) => y > 0 || b.id === 'brooklyn' || [4, 14, 24].every((c) => Math.abs(x - c) > 1);
  const points = [...grid(0.6, W - 0.6, -11, -4.4).filter(clear), ...grid(-20, -1.3, 0.5, 14), ...grid(W + 1.3, W + 20, 0.5, 14)];
  const near = (await sample(page, points)).filter((s) => s !== null && s.nearEdge).map((s) => s!);
  const seen = near.filter((s) => s.flat);
  expect(seen.length, `fixture check, ${what}: enough telling spots on screen`).toBeGreaterThanOrEqual(atLeast);
  const matching = seen.filter((s) => apart(s.game, s.drawing) <= 24).length;
  expect(matching / seen.length, `${what}: ${matching} of ${seen.length} spots match the drawing`).toBeGreaterThan(0.93);
  // Placed within 0.1 m: the game looks more like the drawing where it should be than 0.3 m to any side of there.
  const miss = (to: (s: (typeof near)[number]) => number[]) => near.reduce((sum, s) => sum + Math.min(apart(s.game, to(s)), 80), 0);
  for (const i of [0, 1, 2, 3]) expect(miss((s) => s.drawing), `${what}: not shifted (${i})`).toBeLessThan(miss((s) => s.shifted[i]));
}

test('AC-M28-10: each bridge has its own city, with its own sky and open water', async ({ page }) => {
  await page.setViewportSize(SIZE);
  for (const b of BRIDGES) {
    await toBridge(page, b.name);
    await byTestId(page, 'discover-about-close').click();
    const s = await scenery(page);
    expect(s.backdrop).toBe(b.id);
    expect(s.harbour).toBeUndefined();
    expect(s.sun, `${b.name}: the game's sun is off`).toBeNull();
    expect(s.clouds, `${b.name}: the game's clouds are off`).toEqual([]);
    expect(s.props, `${b.name}: no trees or reeds`).toEqual([]);
    await loadReference(page, b.id);
    // The named sights (Brooklyn: statue and ferry; Sea Link: sun and open water), in the drawing's colours.
    const sights: Point[] = b.id === 'brooklyn' ? [[3.15, -2.6], [20.4, -5.1], [9.1, -8.4]] : [[11.7, -4.2], [9.1, -8.4]]; // Revised 2026-12-30 (play-test): the sun
    await expect.poll(async () => (await sample(page, sights)).map((p) => p !== null && apart(p.game, p.drawing) <= 30), { message: b.name })
      .toEqual(sights.map(() => true));
  }
  await toBridge(page, 'Sydney Harbour Bridge');
  expect((await scenery(page)).backdrop).toBe('sydney');
  expect((await scenery(page)).harbour).toBeUndefined();
  await openApp(page, build.url());
  await startLevel(page, 1);
  expect('backdrop' in (await scenery(page)), 'a campaign level has no backdrop').toBe(false);
});

test('AC-M28-11: the drawings line up with the bridge, and stay there as you pan and zoom', async ({ page }) => {
  await page.setViewportSize(SIZE);
  for (const b of BRIDGES) {
    await toBridge(page, b.name);
    await byTestId(page, 'discover-about-close').click();
    await loadReference(page, b.id);
    await expect.poll(async () => (await sample(page, [[9.1, -8.4]]))[0]!.game[3]).toBe(255);
    await expectDrawingInPlace(page, b, `${b.name}, as it opens`, 40);
    const camera = await page.evaluate(() => window.__bridgeTest!.getCamera());
    for (const [what, view] of [
      ['zoomed in and panned', { center: { x: 6, y: -5 }, zoom: camera.zoom * 1.8 }],
      ['zoomed out', { center: camera.center, zoom: camera.minZoom }],
    ] as const) {
      await page.evaluate((v) => window.__bridgeTest!.setCamera(v), view);
      await expectDrawingInPlace(page, b, `${b.name}, ${what}`, 20);
    }
    await page.evaluate((v) => window.__bridgeTest!.setCamera(v), { center: camera.center, zoom: camera.zoom });
    if (b.towers) {
      // Stone at each tower's foot; through each arch, the sky behind it; no gray column.
      const stone = await sample(page, [[6.87, -1.62], [24.87, -1.62]]);
      const arches = await sample(page, [[7.37, 2.63], [25.37, 2.63]]);
      for (const p of stone) {
        expect(apart(p!.game, p!.drawing), 'the stone tower is drawn').toBeLessThanOrEqual(30);
        expect(p!.game[0] - p!.game[2], 'and it is stone, not gray').toBeGreaterThan(20);
      }
      for (const p of arches) expect(apart(p!.game, p!.drawing), 'you see through the arch').toBeLessThanOrEqual(30);
    } else {
      // The middle tower stays the game's pale concrete.
      const [p] = await sample(page, [[13.7, -5.5]]);
      const [r, g, blue] = p!.game;
      expect(Math.max(r, g, blue) - Math.min(r, g, blue), 'gray concrete').toBeLessThan(30);
      expect(g).toBeGreaterThan(120);
    }
  }
});

test('AC-M28-12: the scenery covers nothing, takes no press, and changes no result', async ({ page }) => {
  await page.setViewportSize(SIZE);
  for (const b of BRIDGES) {
    await toBridge(page, b.name);
    await byTestId(page, 'discover-about-close').click();
    expect((await scenery(page)).backdrop, 'fixture check: the backdrop is in').toBe(b.id);
    // Joints with room around them: a neighbour closer than 0.4 m overlaps them.
    const all = (await design(page)).joints;
    const joints = all.filter((j) => all.every((o) => o === j || Math.hypot(o.x - j.x, o.y - j.y) > 0.4));
    expect(joints.length, 'fixture check').toBeGreaterThan(all.length / 2);
    const covered = await page.evaluate((joints) => {
      (window.__bridgeTest as unknown as SceneryHook).getScenery();
      const canvas = document.querySelector('canvas#game, canvas') as HTMLCanvasElement;
      const box = canvas.getBoundingClientRect();
      const k = canvas.width / box.width;
      return joints.filter((j) => {
        const at = window.__bridgeTest!.worldToScreen(j);
        const [r, g, blue] = canvas.getContext('2d')!.getImageData(Math.round((at.x - box.left) * k), Math.round((at.y - box.top) * k), 1, 1).data;
        return Math.min(r, g, blue) <= 240;
      }).map((j) => j.id);
    }, joints);
    expect(covered, `${b.name}: every joint is drawn white, over the scenery`).toEqual([]);
    const result = await runTest(page);
    expect(result.outcome).toBe('win');
    await expect(byTestId(page, 'result-best')).toHaveText(`Highest stress ${b.stress}%`);
  }
  // The drawn tower is about 1.6 m wide; only the level's 0.5 m tower refuses a joint.
  await toBridge(page, 'Brooklyn Bridge');
  await byTestId(page, 'discover-about-close').click();
  await byTestId(page, 'material-steel').click();
  const before = (await design(page)).members.length;
  await placeMember(page, { x: 8, y: 0 }, { x: 7, y: -1 });
  expect((await design(page)).members.length, "inside the tower's middle").toBe(before);
  if ((await editor(page)).placing) await page.keyboard.press('Escape');
  await placeMember(page, { x: 8, y: 0 }, { x: 7.5, y: -1 });
  expect((await design(page)).members.length, 'on the drawn stone, outside the tower').toBe(before + 1);
});

test('AC-M28-13: no gaps at the widest zoom, and a drawing that cannot be shown breaks nothing', async ({ page }) => {
  await page.setViewportSize(SIZE);
  for (const b of BRIDGES) {
    await toBridge(page, b.name);
    await byTestId(page, 'discover-about-close').click();
    expect((await scenery(page)).backdrop).toBe(b.id);
    for (const x of [b.width / 2, b.width / 2 - 60, b.width / 2 + 60]) {
      // Every 24 px along the four edges of the canvas: at this zoom they're far outside the drawing's own area.
      const edges = await page.evaluate(({ x, width, height }) => {
        const hook = window.__bridgeTest!;
        hook.setCamera({ center: { x, y: hook.getCamera().center.y }, zoom: hook.getCamera().minZoom });
        const out: [number, number][] = [];
        for (let px = 1; px < width; px += 24) out.push([px, 1], [px, height - 2]);
        for (let py = 1; py < height; py += 24) out.push([1, py], [width - 2, py]);
        return out.map(([px, py]) => ({ px, py, at: hook.screenToWorld({ x: px, y: py }) }));
      }, { x, ...SIZE });
      const what = `${b.name}, centred on x = ${x}`;
      const colours = await page.evaluate((edges) => {
        (window.__bridgeTest as unknown as SceneryHook).getScenery(); // draws the camera change
        const canvas = document.querySelector('canvas#game, canvas') as HTMLCanvasElement;
        const box = canvas.getBoundingClientRect();
        const k = canvas.width / box.width;
        return edges.map((e) => [...canvas.getContext('2d')!.getImageData(Math.round((e.px - box.left) * k), Math.round((e.py - box.top) * k), 1, 1).data]);
      }, edges);
      expect(colours.filter((c) => c[3] < 255 || Math.max(...c.slice(0, 3)) < 12 || Math.min(...c.slice(0, 3)) > 250), `${what}: no blank strip`).toEqual([]);
      // Well above the drawing it's still its sky; well below it, clear of the banks, still its deep water.
      const banks = ([x]: number[]) => x > -13 && x < 41;
      const sky = colours.filter((_, i) => edges[i].at.y > 32);
      const water = colours.filter((_, i) => edges[i].at.y < -22 || (edges[i].at.y < -14 && !banks([edges[i].at.x])));
      for (const [part, found, colour] of [['sky', sky, b.sky], ['water', water, DEEP_WATER]] as const) {
        expect(found.length, `fixture check, ${what}: ${part} on the edges`).toBeGreaterThan(20);
        expect(found.filter((c) => apart(c, colour) <= 40).length / found.length, `${what}: the ${part} carries on`).toBeGreaterThan(0.93);
      }
    }
  }

  // Now no SVG can be loaded as an image.
  const problems = trackProblems(page);
  await page.addInitScript(() => {
    const w = window as unknown as { __broken: number };
    w.__broken = 0;
    const broken = (v: string) => {
      if (!/svg/i.test(v.slice(0, 200))) return v;
      w.__broken++;
      return 'data:image/png;base64,AAAA';
    };
    const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')!;
    Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v: string) { src.set!.call(this, broken(String(v))); } });
  });
  for (const b of BRIDGES) {
    await toBridge(page, b.name);
    await expect.poll(() => page.evaluate(() => {
      (window.__bridgeTest as unknown as SceneryHook).getScenery(); // makes sure a frame has been drawn
      return (window as unknown as { __broken: number }).__broken;
    }), { message: 'fixture check: a drawing was refused' }).toBeGreaterThan(0);
    expect((await runTest(page)).outcome, b.name).toBe('win');
  }
  // The browser may log the refused image itself; the game must not throw.
  expect(problems.pageErrors).toEqual([]);
  expectNoProblems({ ...problems, consoleErrors: problems.consoleErrors.filter((e) => !/image|data:|ERR_INVALID_URL/i.test(e)) });
});

// AC-M28-14. 595,992 bytes before M28 plus M28's 20,000 (see AC-M28-08). Once M28 merges, keep only the overall limit.
test('AC-M28-14: with the drawings in, M28 adds at most 20,000 bytes to the single file', () => {
  // A path from each drawing: they are in the build as text.
  expectWithinSizeLimit(['M-800-800h4000V0H-800z', 'M-36 290H36L40 700V868H-40V700Z', 'M0 0v-95h44v42h18v-70h31v57h23v-16h43V0']);
  expect(fs.statSync(requireBuild('single')).size).toBeLessThanOrEqual(595_992 + 20_000);
});
