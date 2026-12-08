// M14e2 acceptance, the earned stars pop in, one after another (AC-M14-37; decisions C11, E8). docs/acceptance/M14-visual-polish.md.
//
// Contract (tests/support/hook-m14e.ts, "AC-M14-37 (DOM)"): when the result panel opens after a pass, each earned star (`result-star` with
// data-state solid or assisted) has exactly one Animation (`el.getAnimations({ subtree: true })`; a CSS animation or element.animate):
// `delay` k x 120 ms (k = 0, 1, 2 for the 1st, 2nd and 3rd earned star), `duration` 120 ms, one iteration, keyframes scale 0.3 and opacity 0,
// then scale 1.15, then scale 1 (`transform: scale()` or the `scale` property). A delayed star waits at its first keyframe (fill backwards or
// both), so a star is never at scale 0 and never flashes at full size before its turn. Empty stars have no animation. A redraw (every frame, a resize) starts
// no new animation: the stars aren't rebuilt each time. With `prefers-reduced-motion: reduce` there are none and the stars are there at once.
// The animation timeline is not the fake clock's (Playwright's clock doesn't drive Web Animations), so the test slows the page's animations to
// 2% with the DevTools protocol (Animation.setPlaybackRate) before the panel opens: the animations are then still running when they're read.
// Timing: three browser tests, about 10 s each.
import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { hasFakeClock } from '../../support/clock';
import { byTestId, useTestBuild } from '../../support/game';
import { openApp, runTest, startLevel, useDesign } from '../../support/loop';
import { starter, type DesignJson } from '../../support/help';

const build = useTestBuild();

/** Slow every animation on the page to 2% of real time (so a 120 ms pop lasts 6 s and can be read). */
async function slowAnimations(page: Page): Promise<CDPSession> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Animation.enable');
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.02 });
  return cdp;
}

interface Pop {
  state: string | null;
  animations: number;
  delay?: number;
  duration?: number;
  iterations?: number;
  fill?: string;
  startTime?: number | null;
  currentTime?: number | null;
  scales?: (number | null)[];
  firstOpacity?: number | null;
  nowScale?: number | null;
  nowOpacity?: number | null;
}

/** What each result star is animating right now; tags the animations it sees (`id` = 'popped') so a later read can tell new ones. */
function readPops(page: Page): Promise<Pop[]> {
  return page.evaluate(() => {
    const num = (v: unknown): number | null => (v === undefined || v === null || v === '' || v === 'auto' ? null : Number.isFinite(Number(v)) ? Number(v) : null);
    const scaleOf = (k: Record<string, unknown>): number | null => {
      const t = String(k.transform ?? '');
      const m = /scale\(\s*([\d.]+)/.exec(t);
      if (m) return Number(m[1]);
      if (t === 'none') return 1;
      if (k.scale !== undefined && k.scale !== 'auto') return num(String(k.scale).split(' ')[0]);
      return t === '' ? null : null;
    };
    const scaleNow = (el: Element): number | null => {
      const cs = getComputedStyle(el);
      if (cs.scale && cs.scale !== 'none') return Number(cs.scale.split(' ')[0]);
      const m = /^matrix\(\s*([-\d.e]+)/.exec(cs.transform);
      return m ? Number(m[1]) : cs.transform === 'none' ? 1 : null;
    };
    return Array.from(document.querySelectorAll('[data-testid="result-star"]')).map((star): Pop => {
      const anims = star.getAnimations({ subtree: true });
      const out: Pop = { state: star.getAttribute('data-state'), animations: anims.length };
      if (anims.length) {
        const a = anims[0];
        const t = a.effect!.getComputedTiming();
        out.delay = Number(t.delay);
        out.duration = Number(t.duration);
        out.iterations = Number(t.iterations);
        out.fill = String(t.fill);
        out.startTime = a.startTime === null ? null : Number(a.startTime);
        out.currentTime = a.currentTime === null ? null : Number(a.currentTime);
        const keys = (a.effect as KeyframeEffect).getKeyframes() as unknown as Record<string, unknown>[];
        const raw = keys.map(scaleOf);
        out.scales = raw.filter((v, i) => i === 0 || v !== raw[i - 1]);
        out.firstOpacity = num(keys[0]?.opacity);
        const target = (a.effect as KeyframeEffect).target as Element;
        out.nowScale = scaleNow(target);
        out.nowOpacity = num(getComputedStyle(target).opacity);
        for (const x of anims) x.id = 'popped';
      }
      return out;
    });
  });
}

/** Let `ms` of page time pass: the fake clock's runFor (it drives requestAnimationFrame, so the app redraws), or a real wait without it. */
const pass = (page: Page, ms: number) => (hasFakeClock(page) ? page.clock.runFor(ms) : page.waitForTimeout(ms));

/** Result stars' animations that were not there at the last `readPops`. */
const newAnimations = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll('[data-testid="result-star"]')).flatMap((s) => s.getAnimations({ subtree: true })).filter((a) => a.id !== 'popped').length,
  );

function twoStarDesign(): DesignJson {
  const ref = structuredClone(starter(1).reference);
  ref.joints.push({ id: 'K1', x: 1, y: -1 });
  ref.members.push({ id: 'B1', a: 'A3', b: 'K1', material: 'wood' }, { id: 'B2', a: 'K1', b: 'J1', material: 'wood' });
  return ref;
}

function expectPop(p: Pop, k: number, what: string) {
  expect(p.animations, `${what}: one animation`).toBe(1);
  expect(p.duration, `${what}: 120 ms long`).toBeCloseTo(120, 0);
  expect(p.iterations, `${what}: once`).toBe(1);
  expect(p.delay, `${what}: starts ${k * 120} ms after the panel opens`).toBeCloseTo(k * 120, 0);
  expect(p.scales, `${what}: scale 0.3, then 1.15, then 1`).toEqual([0.3, 1.15, 1]);
  expect(p.firstOpacity, `${what}: from opacity 0`).toBe(0);
  expect(p.nowScale, `${what}: never at scale 0`).toBeGreaterThanOrEqual(0.29);
  expect(p.nowScale, `${what}: at most 1.15`).toBeLessThanOrEqual(1.151);
  if (k > 0) {
    expect(['backwards', 'both'], `${what}: a later star waits at its first keyframe (fill ${p.fill})`).toContain(p.fill);
    expect(p.nowOpacity, `${what}: still at opacity 0 while it waits`).toBeLessThanOrEqual(0.05);
    expect(p.currentTime, `${what}: it hasn't started yet`).toBeLessThan(p.delay!);
  }
}

test('AC-M14-37: after a ★★★ pass each star has one 120 ms pop (scale 0.3 → 1.15 → 1, opacity from 0), the 1st, 2nd and 3rd starting 0, 120 and 240 ms after the panel opens', async ({ page }) => {
  test.setTimeout(60_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, starter(1).reference);
  await slowAnimations(page);
  const r = await runTest(page);
  expect(r, 'fixture check: ★★★ (probed: $1,821 against ★★★ at $1,910)').toMatchObject({ passed: true, stars: 3 });
  await expect(byTestId(page, 'result-stars')).toBeVisible();
  const pops = await readPops(page);
  expect(pops.map((p) => p.state), 'the data-states are set at once').toEqual(['solid', 'solid', 'solid']);
  await expect(byTestId(page, 'result-star').first(), 'names are set at once').toHaveAccessibleName('star earned');
  pops.forEach((p, k) => expectPop(p, k, `star ${k + 1}`));
  const starts = pops.map((p) => p.startTime!);
  expect(Math.max(...starts) - Math.min(...starts), 'all three begin together; the delays do the spacing').toBeLessThanOrEqual(20);
});

test('AC-M14-37: after a ★★ pass the two earned stars pop (0 and 120 ms) and the empty one has no animation; a redraw (frames, a resize) starts no new one', async ({ page }) => {
  test.setTimeout(60_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, twoStarDesign());
  await slowAnimations(page);
  const r = await runTest(page);
  expect(r, 'fixture check: ★★ (about $1,963)').toMatchObject({ passed: true, stars: 2 });
  const pops = await readPops(page);
  expect(pops.map((p) => p.state)).toEqual(['solid', 'solid', 'empty']);
  expectPop(pops[0], 0, 'star 1');
  expectPop(pops[1], 1, 'star 2');
  expect(pops[2].animations, 'the empty outline has no animation').toBe(0);

  // "No pop again": the panel is redrawn on every frame and on every resize, and a redraw that rebuilt the stars would start their animations over.
  // (The compact form of AC-M13-14 can't be reached with stars on screen: Explain is offered only after a loss, and a loss has no star row, so
  // these re-renders are what the criterion's "switching to the compact form or back" comes to; see the report.)
  await pass(page, 1000);
  expect(await newAnimations(page), 'no new animation after a second of frames').toBe(0);
  await page.setViewportSize({ width: 1100, height: 760 });
  await pass(page, 500);
  await expect(byTestId(page, 'result-star')).toHaveCount(3);
  expect(await newAnimations(page), 'none after the window changes size').toBe(0);
  expect((await readPops(page)).map((p) => p.animations), 'each earned star still has its one animation, and the empty one none').toEqual([1, 1, 0]);
});

test('AC-M14-37: with reduced motion the stars have no animation and are there at once', async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openApp(page, build.url());
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'fixture check: reduced motion is on').toBe(true);
  await startLevel(page, 1);
  await useDesign(page, starter(1).reference);
  await slowAnimations(page);
  const r = await runTest(page);
  expect(r, 'fixture check: ★★★').toMatchObject({ passed: true, stars: 3 });
  await expect(byTestId(page, 'result-star'), 'three stars are shown').toHaveCount(3);
  const pops = await readPops(page);
  expect(pops.map((p) => p.state)).toEqual(['solid', 'solid', 'solid']);
  expect(pops.map((p) => p.animations), 'no animation on any star').toEqual([0, 0, 0]);
  for (const star of await byTestId(page, 'result-star').all()) {
    await expect(star.locator('svg'), 'the star is drawn (one svg)').toHaveCount(1);
    const box = (await star.locator('svg').boundingBox())!;
    expect(box.width, 'a star is there at its full size').toBeGreaterThanOrEqual(19.5);
    expect(await star.evaluate((e) => getComputedStyle(e).opacity), 'and fully opaque').toBe('1');
  }
});
