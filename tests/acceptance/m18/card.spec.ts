// M18b1 acceptance: the bridge card beside the result panel (AC-M18-17). Fixture pack `world` with short cards
// (tests/fixtures/m18/world-card-fixture-1 and -2.json); fake clock (useTestBuild), so the card's 0.6 s delay is fast-forwarded.
//
// Contract (docs/acceptance/M18-real-bridges.md, Conventions (M18b1) and AC-M18-17; tests/support/hook-m18b1.ts):
//   getResult() has firstPass (this run gave the level its first star) and card (the level's card name, or null); getCard() is
//   { open, levelId, from: 'result' | 'book' | null }. data-testid: bridge-card (dialog), bridge-card-kicker ("Inspired by a real
//   bridge"), bridge-card-name, -place, -year, -span, -why, bridge-card-more ("More like this: <more joined with listAnd>", absent
//   when `more` is empty), bridge-card-close (a 44 px "×"), result-about-bridge ("About the real bridge", on a passed world level).
//   The buttons are Next level, Replay, Back to build and Level select (result-next / -replay / -back / -levels; AC-M18-17
//   revised 2026-12-19: Replay, not Retry, as on the screen). Placement and timing are "(check in play-test)":
//   only that the card exists after its delay and doesn't cover or move the buttons is checked.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { getCard, getCardResult } from '../../support/hook-m18b1';
import { passWithReference, runTest, screen, useDesign } from '../../support/loop';
import { useSavedProgressOn } from '../../support/m18-packs';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { cardOf, cardRef, letTimePass, openCardLevel, overlap, passReference, waitForCard, type Box } from './support/m18-cards';

const build = useTestBuild();
const BUTTONS = ['result-next', 'result-back', 'result-replay', 'result-levels'] as const;
const visibleBoxes = async (page: Page) => {
  const out: Record<string, Box> = {};
  for (const id of BUTTONS) if (await byTestId(page, id).isVisible()) out[id] = (await byTestId(page, id).boundingBox())!;
  return out;
};
const MORE = (c: { more: string[] }) => `More like this: ${c.more.slice(0, -1).join(', ')} and ${c.more[c.more.length - 1]}`;

async function layoutChecks(page: Page) {
  await openCardLevel(page, build.url(), 'world-fixture-1');
  const r = await passReference(page, 'world-fixture-1');
  expect((await getCardResult(page))!.firstPass, 'the first star').toBe(true);
  const before = await visibleBoxes(page);
  expect(Object.keys(before).length, 'fixture check: the panel’s buttons are there').toBeGreaterThanOrEqual(3);
  const info = await waitForCard(page);
  expect([info.open, info.levelId, info.from]).toEqual([true, 'world-fixture-1', 'result']);
  await expect(byTestId(page, 'result-panel'), 'the panel is still there').toBeVisible();
  const card = (await byTestId(page, 'bridge-card').boundingBox())!;
  const withCard = await visibleBoxes(page);
  for (const [id, b] of Object.entries(withCard)) {
    expect(overlap(card, b), `the card doesn't overlap ${id}`).toBe(false);
    const same = before[id];
    for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(b[k] - same[k]), `${id} ${k}: it doesn't move when the card opens`).toBeLessThanOrEqual(1);
  }
  await byTestId(page, 'bridge-card-close').click();
  expect((await getCard(page)).open).toBe(false);
  const without = await visibleBoxes(page);
  for (const [id, b] of Object.entries(without)) for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(b[k] - withCard[id][k]), `${id} ${k}: same with and without the card`).toBeLessThanOrEqual(1);
  return r;
}

test('AC-M18-17: first pass at 1024 x 768: the card opens after the panel with its lines in order, no "More like this" when `more` is empty, closes by × and Esc, not by a scene tap; the result is unchanged', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await openCardLevel(page, build.url(), 'world-fixture-1');
  const first = await passReference(page, 'world-fixture-1');
  expect(first.passed).toBe(true);
  const res = await getCardResult(page);
  expect([res!.firstPass, res!.card]).toEqual([true, 'Fixture Bridge One']);
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  expect((await waitForCard(page)).open, 'the card opens once its delay has passed').toBe(true);
  const c = cardOf(1);
  await expect(byTestId(page, 'bridge-card')).toBeVisible();
  await expect(byTestId(page, 'bridge-card-kicker')).toHaveText('Inspired by a real bridge');
  await expect(byTestId(page, 'bridge-card-name')).toHaveText(c.name);
  await expect(byTestId(page, 'bridge-card-place')).toHaveText(c.place);
  await expect(byTestId(page, 'bridge-card-year')).toHaveText(c.year);
  await expect(byTestId(page, 'bridge-card-span')).toHaveText(c.span);
  await expect(byTestId(page, 'bridge-card-about')).toHaveText((c as unknown as { about: string }).about); // M18b3 revision (2026-12-22, play-test: the card describes the bridge, the physics line moves to the book)
  await expect(byTestId(page, 'bridge-card-more')).toHaveText(MORE(c));
  const link = byTestId(page, 'bridge-card-link'); // M18b1 revision 2026-12-20: the Wikipedia link
  await expect(link).toHaveAttribute('href', c.link);
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);
  const ys = await Promise.all(['kicker', 'name', 'place', 'year', 'span', 'about', 'more'].map(async (k) => (await byTestId(page, `bridge-card-${k}`).boundingBox())!.y));
  expect(ys, 'in order, top to bottom').toEqual([...ys].sort((a, b) => a - b));
  expect(new Set(ys).size, 'each on its own line').toBe(7);
  const close = (await byTestId(page, 'bridge-card-close').boundingBox())!;
  expect(close.width).toBeGreaterThanOrEqual(44);
  expect(close.height).toBeGreaterThanOrEqual(44);
  // A tap on the scene doesn't close it.
  await byTestId(page, 'scene-canvas').click({ position: { x: 40, y: 140 }, force: true });
  expect((await getCard(page)).open, 'a scene tap leaves the card open').toBe(true);
  // Esc closes it; the panel and the result are unchanged.
  await page.keyboard.press('Escape');
  expect((await getCard(page)).open, 'Esc closes it').toBe(false);
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  const { firstPass: _a, ...after } = (await getCardResult(page))!;
  const { firstPass: _b, ...was } = res!;
  expect(after, 'closing the card doesn’t change the result').toEqual(was);
  // The second level has an empty `more`: no line. (Next level works once the card is closed.)
  await byTestId(page, 'result-next').click();
  await expect.poll(() => page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('world-fixture-2');
  await passReference(page, 'world-fixture-2');
  await waitForCard(page);
  await expect(byTestId(page, 'bridge-card-name')).toHaveText(cardOf(2).name);
  await expect(byTestId(page, 'bridge-card-more'), 'no `more`, no line').toHaveCount(0);
  // The ×: closes it.
  await byTestId(page, 'bridge-card-close').click();
  expect((await getCard(page)).open).toBe(false);
});

test('AC-M18-17: at 1024 x 768 the card overlaps none of the panel’s buttons and they don’t move with or without it', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await layoutChecks(page);
});

test('AC-M18-17: the same at 1280 x 800', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await layoutChecks(page);
});

test('AC-M18-17: no card on a later pass or a failed run, but "About the real bridge" (at least 44 x 44 px) reopens it on a passed level; no card and no About on a main level', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await openCardLevel(page, build.url(), 'world-fixture-1');
  await passReference(page, 'world-fixture-1');
  await waitForCard(page);
  await byTestId(page, 'bridge-card-close').click();
  // A later pass: firstPass is false, the card stays shut after the delay, About is there.
  await byTestId(page, 'result-back').click();
  await passReference(page, 'world-fixture-1');
  expect((await getCardResult(page))!.firstPass).toBe(false);
  expect((await letTimePass(page)).open, 'no card on a later pass').toBe(false);
  await expect(byTestId(page, 'bridge-card')).toHaveCount(0);
  const about = byTestId(page, 'result-about-bridge');
  await expect(about).toHaveText('About the real bridge');
  const box = (await about.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  await about.click();
  const info = await getCard(page);
  expect([info.open, info.levelId, info.from]).toEqual([true, 'world-fixture-1', 'result']);
  await expect(byTestId(page, 'bridge-card-name'), 'the same card').toHaveText(cardOf(1).name);
  await page.keyboard.press('Escape');
  // A failed run: no card, no About (it needs a pass).
  await byTestId(page, 'result-back').click();
  const ref = cardRef('world-fixture-1') as { joints: unknown[]; members: unknown[] };
  await useDesign(page, { ...ref, members: ref.members.slice(0, 2) });
  const failed = await runTest(page);
  expect(failed.passed, 'fixture check: the broken design fails').toBe(false);
  expect((await letTimePass(page)).open, 'no card on a failed run').toBe(false);
  await expect(byTestId(page, 'result-about-bridge')).toHaveCount(0);
});

test('AC-M18-17: a main level (a first pass, with a star earned now) opens no card and shows no About the real bridge', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await useSavedProgressOn(page, 'm18-fresh');
  await page.goto(build.url());
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await byTestId(page, 'menu-play').click();
  await byTestId(page, 'level-tile').first().click();
  await expect.poll(() => screen(page)).toBe('build');
  await passWithReference(page, 1);
  const res = await getCardResult(page);
  expect([res!.firstPass, res!.card], 'a first star, and no card on a main level').toEqual([true, null]);
  expect((await letTimePass(page)).open).toBe(false);
  await expect(byTestId(page, 'result-about-bridge')).toHaveCount(0);
  await expect(byTestId(page, 'result-panel'), 'fixture check: the panel is up').toBeVisible();
});

test.describe('by touch', () => {
  test.use(IPAD);
  test('AC-M18-17: iPad landscape: the card fits the screen without scrolling the page, its text is at least 14 px, × is at least 44 px and closes it by tap, About reopens it by tap', async ({ page }) => {
    await page.setViewportSize(IPAD_LANDSCAPE);
    await openCardLevel(page, build.url(), 'world-fixture-1', { touch: true });
    await passReference(page, 'world-fixture-1');
    expect((await waitForCard(page)).open).toBe(true);
    const vp = IPAD_LANDSCAPE;
    const card = (await byTestId(page, 'bridge-card').boundingBox())!;
    expect(card.x).toBeGreaterThanOrEqual(0);
    expect(card.y).toBeGreaterThanOrEqual(0);
    expect(card.x + card.width).toBeLessThanOrEqual(vp.width + 0.5);
    expect(card.y + card.height).toBeLessThanOrEqual(vp.height + 0.5);
    const sizes = await page.evaluate(() => ['kicker', 'name', 'place', 'year', 'span', 'about', 'more'].map((k) => [k, parseFloat(getComputedStyle(document.querySelector(`[data-testid="bridge-card-${k}"]`)!).fontSize)] as const));
    for (const [k, px] of sizes) expect(px, `${k} text size`).toBeGreaterThanOrEqual(14);
    expect(await page.evaluate(() => document.scrollingElement!.scrollHeight <= window.innerHeight + 1 && document.scrollingElement!.scrollWidth <= window.innerWidth + 1), 'the page doesn’t scroll').toBe(true);
    const close = (await byTestId(page, 'bridge-card-close').boundingBox())!;
    expect(Math.min(close.width, close.height)).toBeGreaterThanOrEqual(44);
    await byTestId(page, 'bridge-card-close').tap();
    expect((await getCard(page)).open).toBe(false);
    const about = byTestId(page, 'result-about-bridge');
    const ab = (await about.boundingBox())!;
    expect(Math.min(ab.width, ab.height)).toBeGreaterThanOrEqual(44);
    await about.tap();
    expect((await getCard(page)).open).toBe(true);
  });
});
