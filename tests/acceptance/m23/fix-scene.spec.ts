// "Help me fix it" on the scene: what Where outlines, and Rewatch (AC-M23-45, 47). Contract: support/fix-page.ts. What's marked for every failure is
// fix-words.test.ts and fix-tips.test.ts; here it's what is drawn.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import type { FixtureName } from '../../support/diagnosis';
import { failFixture } from '../../support/explain';
import { byTestId, useTestBuild } from '../../support/game';
import { focus } from '../../support/hook-m09';
import { drawOrder } from '../../support/hook-m13';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles } from '../../support/hook-m14b';
import { result } from '../../support/loop';
import { toResult } from '../m20/support/test-run';
import { contextOf, LAPTOP, press } from '../m20/support/toolbar';
import { FIX, STEPS, triangles } from './support/fix';
import { again, failOn, fixMarks, fixState, goTo, levelOf, openFix, said, type FixMark } from './support/fix-page';
import { cameraOf, wait } from './support/page';

const build = useTestBuild();
const STEEL = 'stronger-stuff';
const wood = triangles(levelOf(STEEL), 1, 'wood');
test.use(contextOf(LAPTOP));

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Where a mark should be: its piece's ends, or its joint or support, as drawn in the same frame. */
async function ends(page: Page, m: FixMark) {
  const s = await drawnStructure(page);
  if (m.kind === 'member') {
    const piece = s.members.find((x) => x.id === m.id)!;
    return [piece.from, piece.to];
  }
  const at = [...s.joints, ...s.anchors].find((x) => x.id === m.id)!.at;
  return [at, at];
}
async function expectOnItsPiece(page: Page, m: FixMark, where: string) {
  const [from, to] = await ends(page, m);
  for (const [mark, end] of [[m.from, from], [m.to, to]]) expect(Math.hypot(mark.x - end.x, mark.y - end.y), where).toBeLessThan(1);
}
const marksNothing = async (page: Page, where: string) => {
  expect(await fixMarks(page), where).toEqual([]);
  expect(await drawOrder(page), where).not.toContain('fix-marks');
  expect(await focus(page), where).toBeNull();
};

test('AC-M23-45: Where outlines the piece that broke and no other: dark orange with a white edge, round it, over the pieces; no other step does', async ({ page }) => {
  await failOn(page, build.url(), LAPTOP, STEEL, wood, 2);
  const { failure } = (await result(page))!;
  await marksNothing(page, 'the result');
  await openFix(page, LAPTOP);
  for (const step of STEPS) {
    await goTo(page, LAPTOP, step);
    if (step !== 'where') {
      await marksNothing(page, step);
      continue;
    }
    const marks = await fixMarks(page);
    expect(marks.map(({ kind, id }) => ({ kind, id }))).toEqual([{ kind: 'member', id: failure!.memberId }]);
    const [m] = marks;
    await expectOnItsPiece(page, m, 'round its piece');
    const [r, g, b] = rgb(m.colour);
    expect(r > 1.5 * g && g > b && r < 210, `${m.colour}: dark orange`).toBe(true);
    expect(rgb(m.edge).every((x) => x > 240), `${m.edge}: white`).toBe(true);
    const piece = (await drawnStructure(page)).members.find((x) => x.id === m.id)!;
    expect(m.reach, 'outside the piece').toBeGreaterThan(piece.width / 2);
    expect(m.reach, 'and close to it').toBeLessThan(piece.width / 2 + 24);
    const order = await drawOrder(page);
    expect(order.indexOf('fix-marks'), order.join()).toBeGreaterThan(Math.max(order.indexOf('web-members'), order.indexOf('road-members'), order.indexOf('joints')));
  }
});

test('AC-M23-45: the outline follows its piece when the view moves, and stands still by itself, with and without Reduce Motion', async ({ page }) => {
  await failOn(page, build.url(), LAPTOP, STEEL, wood);
  await openFix(page, LAPTOP);
  await goTo(page, LAPTOP, 'where');
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await page.emulateMedia({ reducedMotion });
    const before = await fixMarks(page);
    expect(before, reducedMotion).toHaveLength(1);
    await wait(page, 1_500);
    expect(await fixMarks(page), `${reducedMotion}: still`).toEqual(before);
    const c = await cameraOf(page);
    await page.evaluate((p) => window.__bridgeTest!.setCamera(p), { center: { x: c.center.x + 1, y: c.center.y }, zoom: 0.9 * c.zoom });
    const [m] = await fixMarks(page);
    expect(Math.abs(m.from.x - before[0].from.x), `${reducedMotion}: fixture check: the view moved`).toBeGreaterThan(10);
    await expectOnItsPiece(page, m, `${reducedMotion}: it follows`);
  }
});

const PLACES: [FixtureName, FixMark['kind'], keyof typeof FIX.where, boolean][] = [
  ['soil-heavy', 'anchor', 'support', true],
  ['square-unbraced', 'joints', 'joints', true],
  ['deck-gap', 'gap', 'place', false],
  ['step-road', 'point', 'place', false],
];
test('AC-M23-45: a support, joints, a gap and a step are outlined where they are; no way into Force Analysis from a gap or a step', async ({ page }) => {
  test.setTimeout(90_000);
  for (const [name, kind, words, forces] of PLACES) {
    await failFixture(page, build.url(), name);
    await openFix(page, LAPTOP);
    await goTo(page, LAPTOP, 'where');
    expect(await said(page), name).toEqual(FIX.where[words]);
    const marks = await fixMarks(page);
    expect(marks.length, name).toBeGreaterThan(0);
    for (const m of marks) {
      expect(m.kind, name).toBe(kind);
      if (m.id) await expectOnItsPiece(page, m, name);
    }
    if (name === 'deck-gap') {
      const at = await page.evaluate(() => [4, 6].map((x) => window.__bridgeTest!.worldToScreen({ x, y: 0 }).x));
      expect(marks.map((m) => [m.from.x, m.to.x].sort((p, q) => p - q).map(Math.round))).toEqual([at.map(Math.round)]);
    }
    await expect(byTestId(page, 'fix-more')).toBeVisible({ visible: forces });
  }
});

test('AC-M23-45: over budget, and with nowhere to show, it outlines nothing', async ({ page }) => {
  await failOn(page, build.url(), LAPTOP, STEEL, triangles(levelOf(STEEL), 1, 'steel'));
  await openFix(page, LAPTOP);
  await goTo(page, LAPTOP, 'where');
  expect(await said(page)).toEqual(FIX.where.budget);
  await marksNothing(page, 'over budget');
  await failFixture(page, build.url(), 'timeout');
  await openFix(page, LAPTOP);
  await goTo(page, LAPTOP, 'where');
  expect(await said(page)).toEqual(FIX.where.none);
  await marksNothing(page, 'out of time');
});

// ---- Rewatch ----

const rewatch = async (page: Page) => (await fixState(page))!.rewatch!;
const wheel = async (page: Page) => (await drawnVehicles(page)).find((v) => v.look === 'test')!.wheels[0].centre.x;

test('AC-M23-47: Rewatch plays at once at quarter speed, from 1.5 seconds before it broke, and stops there; Play again repeats it', async ({ page }) => {
  await failOn(page, build.url(), LAPTOP, STEEL, wood);
  const scene = await page.evaluate(() => (window.__bridgeTest as unknown as { getResultScene(): { frame: number } }).getResultScene());
  const still = await wheel(page);
  await openFix(page, LAPTOP);
  const start = async () => {
    const r = await rewatch(page);
    expect(r).toMatchObject({ playing: true, speed: 0.25 });
    expect(Math.abs(r.to - scene.frame), 'it stops at the moment it broke').toBeLessThanOrEqual(1);
    expect(r.to - r.frame, '1.5 s before, and no more than a few frames in').toBeLessThanOrEqual(91);
    expect(r.to - r.frame).toBeGreaterThan(70);
    expect(still - (await wheel(page)), 'the car is back where it was then').toBeGreaterThan(20);
  };
  await goTo(page, LAPTOP, 'rewatch');
  await start();
  expect(await said(page)).toEqual([FIX.rewatch.broke, FIX.rewatch.text]);
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  const from = (await rewatch(page)).frame;
  await wait(page, 2_000);
  const moved = (await rewatch(page)).frame - from;
  expect(moved, `${moved} frames in 2 s at a quarter speed`).toBeGreaterThan(24);
  expect(moved).toBeLessThan(40);
  await fastForwardUntil(page, async () => !(await rewatch(page)).playing, 8_000, 250);
  const end = await rewatch(page);
  expect([end.playing, end.frame]).toEqual([false, end.to]);
  expect(Math.abs((await wheel(page)) - still)).toBeLessThan(1);
  await wait(page, 1_000);
  expect((await rewatch(page)).frame, 'it stays there').toBe(end.to);
  await expect(byTestId(page, 'fix-panel')).toBeVisible();

  await expect(byTestId(page, 'fix-more')).toHaveText(FIX.more.again);
  await press(page, LAPTOP, 'fix-more');
  await start();
  // Left half way: the scene is the moment again.
  await goTo(page, LAPTOP, 'where');
  expect(Math.abs((await wheel(page)) - still), 'Where shows the moment').toBeLessThan(1);
  await press(page, LAPTOP, 'fix-close');
  expect(Math.abs((await wheel(page)) - still), 'and so does the result').toBeLessThan(1);
  await press(page, LAPTOP, 'result-replay');
  await expect(byTestId(page, 'replay-bar'), 'Replay is as it was').toBeVisible();
});

test('AC-M23-47: with Reduce Motion it shows the moment itself, still, until you press Play again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await failOn(page, build.url(), LAPTOP, STEEL, wood);
  await openFix(page, LAPTOP);
  await goTo(page, LAPTOP, 'rewatch');
  const r = await rewatch(page);
  expect([r.playing, r.frame]).toEqual([false, r.to]);
  await wait(page, 1_000);
  expect((await rewatch(page)).frame).toBe(r.to);
  await press(page, LAPTOP, 'fix-more');
  const again = await rewatch(page);
  expect([again.playing, again.speed]).toEqual([true, 0.25]);
  expect(again.to - again.frame).toBeGreaterThan(70);
});

test('AC-M23-47: when nothing broke: "what happened", up to where the car left the road, or the end; over budget there’s no Rewatch', async ({ page }) => {
  test.setTimeout(90_000);
  for (const name of ['deck-gap', 'steep-road'] as const) {
    await failFixture(page, build.url(), name);
    const moment = await page.evaluate(() => (window.__bridgeTest as unknown as { getResultScene(): { frame: number } }).getResultScene().frame);
    await openFix(page, LAPTOP);
    await goTo(page, LAPTOP, 'rewatch');
    expect(await said(page), name).toEqual([FIX.rewatch.happened, FIX.rewatch.text]);
    const r = await rewatch(page);
    expect(Math.abs(r.to - moment), name).toBeLessThanOrEqual(1);
    expect(r.playing, name).toBe(true);
    await fastForwardUntil(page, async () => !(await rewatch(page)).playing, 8_000, 250);
    expect((await rewatch(page)).frame, name).toBe(r.to);
  }
  await failOn(page, build.url(), LAPTOP, STEEL, triangles(levelOf(STEEL), 1, 'steel'));
  await openFix(page, LAPTOP);
  await expect(byTestId(page, 'fix-rewatch')).toBeHidden();
});

// ---- Nothing in Build ----

test('AC-M23-48: nothing is outlined or marked in Build, by any way back, nor once Force Analysis is closed', async ({ page }) => {
  test.setTimeout(60_000);
  const built = async () => {
    const { members, joints, anchors } = await drawnStructure(page);
    return JSON.stringify([members.map((m) => [m.id, m.fill, m.outline, m.alpha, m.selected, m.dangerHalo]), joints.map((j) => j.id), anchors.map((a) => a.id)]);
  };
  await failOn(page, build.url(), LAPTOP, STEEL, wood);
  await again(page, LAPTOP);
  const plain = await built();
  const ways: Record<string, () => Promise<unknown>> = {
    'Back to build': () => press(page, LAPTOP, 'fix-back'),
    'a press outside': () => page.mouse.click(700, 150),
    'Close, then Back to build': async () => {
      await press(page, LAPTOP, 'fix-close');
      await press(page, LAPTOP, 'result-back');
    },
    'the replay': async () => {
      await press(page, LAPTOP, 'fix-close');
      await press(page, LAPTOP, 'result-replay');
      await press(page, LAPTOP, 'replay-build');
    },
    'Force Analysis, then closing it': async () => {
      await press(page, LAPTOP, 'fix-more');
      await expect(byTestId(page, 'analysis-bar')).toBeVisible();
      await press(page, LAPTOP, 'analysis-toggle');
      await expect(byTestId(page, 'analysis-bar')).toBeHidden();
    },
  };
  for (const [name, go] of Object.entries(ways)) {
    await toResult(page, LAPTOP);
    await openFix(page, LAPTOP);
    await goTo(page, LAPTOP, 'where');
    expect(await fixMarks(page), 'fixture check: outlined').toHaveLength(1);
    await go();
    await expect(byTestId(page, 'test-start')).toBeVisible();
    await marksNothing(page, name);
    await expect.poll(built, `${name}: the bridge looks as it did`).toBe(plain);
  }
});
