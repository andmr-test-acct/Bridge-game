// M29 part B on screen: the bay, the towers and the scenery's manners (criteria in docs/acceptance/M29-golden-gate.md).
// Contract the build must provide:
// - getScenery().backdrop === 'golden-gate' on the Golden Gate; `sun` null, `clouds` and `props` empty.
// - The drawings are drawn on the main canvas, each loaded as an image. golden-gate.svg: x m = (x - 300) / 50,
//   height m = (600 - y) / 50, drawn over x -880..3280, y -800..1300. golden-gate-towers.svg: x m = (x - 400) / 50,
//   height m = (700 - y) / 50, drawn over x 640..2400, y 215..1010, over the banks and behind every piece.
// The colour checks compare the game's canvas with the designed SVGs, rendered here by the same browser.
import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { byTestId, design, editor, placeMember, useTestBuild } from '../../support/game';
import { scenery as sceneryInfo, type SceneryHook } from '../../support/hook-m14c';
import { openApp, runTest, screen } from '../../support/loop';
import { expectWithinSizeLimit } from '../../support/size';
import { requireBuild } from '../../support/builds';

const build = useTestBuild();
const SIZE = { width: 1366, height: 768 };
type Point = [x: number, y: number];
const SKY = [0x40, 0x78, 0xaa];
const DEEP_WATER = [0x34, 0x36, 0x6a];

async function toBridge(page: Page) {
  await openApp(page, build.url());
  await byTestId(page, 'menu-discover').click();
  await byTestId(page, 'discover-splash-close').click();
  await byTestId(page, 'discover-card').filter({ hasText: 'Golden Gate Bridge' }).click();
  await expect.poll(() => screen(page)).toBe('build');
  await byTestId(page, 'discover-about-close').click();
}
/** getScenery() as M28 extended it. */
const scenery = async (page: Page) => (await sceneryInfo(page)) as unknown as { backdrop?: string; sun: unknown; clouds: unknown[]; props: unknown[] };

const svg = (name: string) => fs.readFileSync(`docs/design/b065/${name}.svg`, 'utf8');

/** The bay over its drawn area with the towers on top, where the Conventions put them, kept on the page. */
async function loadReference(page: Page) {
  await page.evaluate(async ({ back, towers }) => {
    const image = async (text: string, x: number, y: number, w: number, h: number) => {
      const root = /<svg[^>]*>/.exec(text)![0];
      const wide = root.replace(/\s(width|height|viewBox)="[^"]*"/g, '').replace('<svg', `<svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"`);
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text.replace(root, wide));
      await img.decode();
      return img;
    };
    const canvas = document.createElement('canvas');
    canvas.width = 4160;
    canvas.height = 2100;
    const c = canvas.getContext('2d', { willReadFrequently: true })!;
    c.drawImage(await image(back, -880, -800, 4160, 2100), 0, 0);
    // Towers' (400, 700) and the bay's (300, 600) are both world (0, 0).
    c.drawImage(await image(towers, 640, 215, 1760, 795), 640 - 100 + 880, 215 - 100 + 800);
    Object.assign(window, { __ref: c });
  }, { back: svg('golden-gate'), towers: svg('golden-gate-towers') });
}

/** For each world point: the game's colour, the drawing's there, whether it's flat within 0.1 m, and whether an edge is near. */
const sample = (page: Page, points: Point[]) =>
  page.evaluate((points) => {
    (window.__bridgeTest as unknown as SceneryHook).getScenery(); // draws a camera change that no frame has drawn yet
    const { __ref: ref } = window as unknown as { __ref: CanvasRenderingContext2D };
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
      const [u, v] = [300 + 50 * x + 880, 600 - 50 * y + 800];
      const refAt = (du: number, dv: number) => [...ref.getImageData(Math.round(u + du), Math.round(v + dv), 1, 1).data];
      const here = refAt(0, 0);
      const around = (d: number) => [[-d, 0], [d, 0], [0, -d], [0, d], [-d, -d], [d, d], [-d, d], [d, -d]].map(([a, b]) => far(refAt(a, b), here));
      return {
        game: [...game.data.slice(o, o + 4)],
        drawing: here,
        // At least a screen pixel each way, however far out you are.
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

/** Open water under the middle of the bridge and the sky beyond both ends: flat spots beside an edge show the placing. */
async function expectDrawingInPlace(page: Page, what: string, atLeast: number) {
  const points = [...grid(7.5, 26.5, -11, -5.9), ...grid(-20, -1.3, 0.5, 14), ...grid(41.3, 55, 0.5, 14)];
  const near = (await sample(page, points)).filter((s) => s !== null && s.nearEdge).map((s) => s!);
  const seen = near.filter((s) => s.flat);
  expect(seen.length, `fixture check, ${what}: enough telling spots on screen`).toBeGreaterThanOrEqual(atLeast);
  const matching = seen.filter((s) => apart(s.game, s.drawing) <= 24).length;
  expect(matching / seen.length, `${what}: ${matching} of ${seen.length} spots match the drawing`).toBeGreaterThan(0.93);
  // Placed within 0.1 m: the game looks more like the drawing where it should be than 0.3 m to any side of there.
  const miss = (to: (s: (typeof near)[number]) => number[]) => near.reduce((sum, s) => sum + Math.min(apart(s.game, to(s)), 80), 0);
  for (const i of [0, 1, 2, 3]) expect(miss((s) => s.drawing), `${what}: not shifted (${i})`).toBeLessThan(miss((s) => s.shifted[i]));
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** The criteria's useful points, read at 1366 x 768. */
const POINTS: [string, Point, string][] = [
  ['left tower', [5.35, 3.6], '#df7044'], ['right tower', [28.55, 3.6], '#be4b2f'],
  ['left tower’s foot', [6, -5.75], '#a39384'], ['right tower’s foot', [28, -5.75], '#a39384'],
  ['pylon', [33.8, -2.2], '#b9aa98'], ['fort', [35.7, -2.45], '#a75541'],
  ['left sail', [8.6, -7], '#ffeac1'], ['open water', [17, -9], '#45788c'],
];

test('AC-M29-09: the bay and the towers are drawn in place, you see between the legs, and they stay there as you pan and zoom', async ({ page }) => {
  await page.setViewportSize(SIZE);
  await toBridge(page);
  const s = await scenery(page);
  expect(s.backdrop).toBe('golden-gate');
  expect(s.sun).toBeNull();
  expect(s.clouds).toEqual([]);
  expect(s.props).toEqual([]);
  await loadReference(page);

  await expect.poll(async () => (await sample(page, POINTS.map((p) => p[1]))).map((p, i) => (p && apart(p.game, hex(POINTS[i][2])) <= 30 ? 'ok' : `${POINTS[i][0]}: ${p?.game}`)))
    .toEqual(POINTS.map(() => 'ok'));
  // Between each tower's legs (off the grid's lines): the sky behind it, not a gray column.
  for (const p of await sample(page, [[6.13, 5.13], [28.13, 5.13]])) expect(apart(p!.game, p!.drawing), 'you see between the legs').toBeLessThanOrEqual(30);

  await expectDrawingInPlace(page, 'as it opens', 40);
  const camera = await page.evaluate(() => window.__bridgeTest!.getCamera());
  for (const [what, view] of [
    ['zoomed in and panned', { center: { x: 10, y: -6 }, zoom: camera.zoom * 1.8 }],
    ['zoomed out', { center: camera.center, zoom: camera.minZoom }],
  ] as const) {
    await page.evaluate((v) => window.__bridgeTest!.setCamera(v), view);
    await expectDrawingInPlace(page, what, 20);
  }
});

test('AC-M29-10: the scenery covers no joint, takes no press and changes no result; only the tower’s own width refuses', async ({ page }) => {
  await page.setViewportSize(SIZE);
  await toBridge(page);
  expect((await scenery(page)).backdrop, 'fixture check: the backdrop is in').toBe('golden-gate');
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
  expect(covered, 'every joint is drawn white, over the scenery').toEqual([]);

  // The drawn tower is about 2 m wide; only the level's 0.5 m tower refuses a joint.
  await byTestId(page, 'material-steel').click();
  const before = (await design(page)).members.length;
  await placeMember(page, { x: 5, y: 0 }, { x: 6, y: 1 });
  expect((await design(page)).members.length, "inside the tower's middle").toBe(before);
  if ((await editor(page)).placing) await page.keyboard.press('Escape');
  await placeMember(page, { x: 5, y: 0 }, { x: 6.5, y: 1 });
  expect((await design(page)).members.length, 'on the drawn tower, outside its width').toBe(before + 1);

  await byTestId(page, 'discover-restore').click();
  expect((await runTest(page)).outcome).toBe('win');
});

test('AC-M29-10: no gaps or black band at the widest zoom, and a drawing that cannot be shown breaks nothing', async ({ page }) => {
  await page.setViewportSize(SIZE);
  await toBridge(page);
  expect((await scenery(page)).backdrop).toBe('golden-gate');
  for (const x of [20, -40, 80]) {
    // Every 24 px along the four edges of the canvas, and every 2 px down both sides (a black band would be thin).
    const { colours, at } = await page.evaluate(({ x, width, height }) => {
      const hook = window.__bridgeTest!;
      hook.setCamera({ center: { x, y: hook.getCamera().center.y }, zoom: hook.getCamera().minZoom });
      (window.__bridgeTest as unknown as SceneryHook).getScenery(); // draws the camera change
      const out: [number, number][] = [];
      for (let px = 1; px < width; px += 24) out.push([px, 1], [px, height - 2]);
      for (let py = 1; py < height; py += 24) out.push([1, py], [width - 2, py]);
      const canvas = document.querySelector('canvas#game, canvas') as HTMLCanvasElement;
      const box = canvas.getBoundingClientRect();
      const k = canvas.width / box.width;
      const read = (px: number, py: number) => [...canvas.getContext('2d')!.getImageData(Math.round((px - box.left) * k), Math.round((py - box.top) * k), 1, 1).data];
      const colours = out.map(([px, py]) => read(px, py));
      const at = out.map(([px, py]) => hook.screenToWorld({ x: px, y: py }));
      for (let py = height / 4; py < height - 2; py += 2) for (const px of [1, width - 2]) {
        colours.push(read(px, py));
        at.push(hook.screenToWorld({ x: px, y: py }));
      }
      return { colours, at };
    }, { x, ...SIZE });
    const what = `centred on x = ${x}`;
    const dark = (c: number[]) => Math.max(...c.slice(0, 3)) < 45;
    const banks = (p: { x: number; y: number }) => p.x > -15 && p.x < 55 && p.y < 1;
    expect(colours.filter((c, i) => c[3] < 255 || Math.min(...c.slice(0, 3)) > 250 || (dark(c) && !banks(at[i]))), `${what}: no blank strip or black band`).toEqual([]);
    const sky = colours.filter((_, i) => at[i].y > 32);
    const water = colours.filter((_, i) => at[i].y < -22 || (at[i].y < -15 && !banks(at[i])));
    for (const [part, found, colour] of [['sky', sky, SKY], ['water', water, DEEP_WATER]] as const) {
      expect(found.length, `fixture check, ${what}: ${part} on the edges`).toBeGreaterThan(20);
      expect(found.filter((c) => apart(c, colour) <= 40).length / found.length, `${what}: the ${part} carries on`).toBeGreaterThan(0.93);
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
  await toBridge(page);
  await expect.poll(() => page.evaluate(() => {
    (window.__bridgeTest as unknown as SceneryHook).getScenery();
    return (window as unknown as { __broken: number }).__broken;
  }), { message: 'fixture check: a drawing was refused' }).toBeGreaterThan(0);
  expect((await runTest(page)).outcome).toBe('win');
  expect(problems.pageErrors).toEqual([]);
  expectNoProblems({ ...problems, consoleErrors: problems.consoleErrors.filter((e) => !/image|data:|ERR_INVALID_URL/i.test(e)) });
});

// AC-M29-11. The growth limit holds until M29 merges; then only the overall limit (agreed convention, 2026-12-24).
test('AC-M29-11: with both bridges and all the art in, the single file grew by at most 12,500 bytes', () => {
  expectWithinSizeLimit(['Akashi Kaikyo Bridge', 'Kobe, Japan', 'discover-golden-gate', 'M-900-800h4200V0H-900z', 'M2078 668h44']);
  const bytes = fs.statSync(requireBuild('single')).size;
  expect(bytes, `${bytes} bytes; M28 was 614,539`).toBeLessThanOrEqual(614_539 + 12_500);
});
