// M14d acceptance, AC-M14-42: the cached picture is the live picture (check in play-test, so the numbers are a target).
// With the scenery clock fixed at 0, a frame drawn from the cache matches the same frame drawn live (setSceneryCache(false)) within
// 3 per channel at every point of a 32 x 24 grid over the canvas (laptop 1280 x 800, DPR 1), except near a cloud: within 52 px across
// and 32 px up or down of a cloud's `at` (getScenery().clouds, CSS px on the canvas; the canvas is at DPR 1, so also device px),
// where clouds now cover the ridges (Q3). Reading "within 52 px across and 32 px up or down" as |dx| <= 52 and |dy| <= 32.
// Cases: First crossing in Build; Heavy river in Force Analysis (the wash over the cached layers); The canyon in Test mode, paused at
// 0.3 s (frame 18 or just after; the far wall and the haze, no water).
// Contract (tests/support/hook-m14d.ts): getFrameStats(), resetFrameStats(), setSceneryCache(on); cache.state is 'valid' for the cached
// capture and 'off' for the live one. Fake clock.
import { expect, test, type Page } from '@playwright/test';
import { SCENE_CANVAS } from '../../support/hook';
import { byTestId, useTestBuild } from '../../support/game';
import { LAPTOP } from '../../support/hook-m13';
import { frameStats, resetFrameStats, setSceneryCache, untilCacheValid } from '../../support/hook-m14d';
import { scenery, setSceneryClock } from '../../support/hook-m14c';
import { bundledLevelJson } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { pass, pauseRun, runUntilFrame } from '../../support/m14b-browser';

const build = useTestBuild();
const COLS = 32;
const ROWS = 24;
const TOLERANCE = 3;

/** The canvas's pixels at the centres of a COLS x ROWS grid, as [x, y, r, g, b]. */
const sample = (page: Page) =>
  page.evaluate(
    ([sel, cols, rows]) => {
      const c = document.querySelector<HTMLCanvasElement>(sel as string)!;
      const img = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
      const out: number[][] = [];
      for (let j = 0; j < (rows as number); j++)
        for (let i = 0; i < (cols as number); i++) {
          const x = Math.min(c.width - 1, Math.floor(((i + 0.5) / (cols as number)) * c.width));
          const y = Math.min(c.height - 1, Math.floor(((j + 0.5) / (rows as number)) * c.height));
          const k = (y * c.width + x) * 4;
          out.push([x, y, img.data[k], img.data[k + 1], img.data[k + 2]]);
        }
      return { width: c.width, height: c.height, dpr: window.devicePixelRatio, points: out };
    },
    [SCENE_CANVAS, COLS, ROWS] as const,
  );

type Setup = (page: Page) => Promise<void>;
const cases: { name: string; level: string; setup: Setup }[] = [
  { name: 'First crossing in Build (water, the grid)', level: 'first-crossing', setup: async () => {} },
  {
    name: 'Heavy river in Force Analysis (the wash over the cached layers)',
    level: 'heavy-river',
    setup: async (page) => {
      await useDesign(page, bundledLevelJson('heavy-river').reference);
      await byTestId(page, 'analysis-toggle').click();
      await pass(page, 50);
    },
  },
  {
    name: 'The canyon in Test mode, paused at 0.3 s (the far wall and the haze, no water)',
    level: 'the-canyon',
    setup: async (page) => {
      await useDesign(page, bundledLevelJson('the-canyon').reference);
      await byTestId(page, 'test-start').click();
      await runUntilFrame(page, 18);
      await pauseRun(page);
    },
  },
];

test('AC-M14-42: the frame drawn from the cache matches the live one within 3 per channel except near clouds, in Build, Force Analysis and Test mode', async ({ page }) => {
  const worst: string[] = [];
  for (const c of cases) {
    await openAt(page, build.url(), LAPTOP, c.level);
    await setSceneryClock(page, 0);
    await c.setup(page);
    await pass(page, 100);
    const settled = await untilCacheValid(page, 1500, 100);
    expect(settled.cache.state, `${c.name}: fixture check: the picture is drawn from a valid cache`).toBe('valid');
    await pass(page, 100);
    const clouds = (await scenery(page)).clouds;
    expect(clouds.length, `${c.name}: fixture check: there are clouds to leave out`).toBeGreaterThan(0);

    const cached = await sample(page);
    expect(cached.dpr, 'fixture check: DPR 1').toBe(1);
    expect(cached.points.length).toBe(COLS * ROWS);

    await resetFrameStats(page);
    await setSceneryCache(page, false);
    await pass(page, 100);
    const off = await frameStats(page);
    expect(off.cache.state, `${c.name}: the cache is off`).toBe('off');
    expect(off.frames.count, `${c.name}: fixture check: a live frame was drawn after switching the cache off`).toBeGreaterThan(0);
    const live = await sample(page);
    await setSceneryCache(page, true);

    let compared = 0;
    let maxDiff = 0;
    let at = '';
    const colours = new Set<string>();
    cached.points.forEach((p, k) => {
      const [x, y] = p;
      if (clouds.some((cl) => Math.abs(x - cl.at.x) <= 52 && Math.abs(y - cl.at.y) <= 32)) return;
      compared++;
      colours.add(p.slice(2).join(','));
      const d = Math.max(...[2, 3, 4].map((i) => Math.abs(p[i] - live.points[k][i])));
      if (d > maxDiff) {
        maxDiff = d;
        at = `(${x}, ${y}): cached ${p.slice(2)} vs live ${live.points[k].slice(2)}`;
      }
    });
    worst.push(`${c.name}: largest difference ${maxDiff} over ${compared} points`);
    expect(compared, `${c.name}: fixture check: most of the grid is compared (not near clouds)`).toBeGreaterThan(COLS * ROWS * 0.6);
    expect(colours.size, `${c.name}: fixture check: the picture isn't flat`).toBeGreaterThan(8);
    expect(maxDiff, `${c.name}: cached vs live, worst point ${at}`).toBeLessThanOrEqual(TOLERANCE);
  }
  test.info().annotations.push({ type: 'largest-difference', description: worst.join('; ') });
  console.log(worst.join('\n'));
});
