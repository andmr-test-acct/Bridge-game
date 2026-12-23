// M20c1 acceptance: the opening fits, and nothing overlaps (AC-M20-05), in the wide test font the browser tests already use.
//
// Contract: as opening-picture.spec.ts (data-part elements in "screen-scenery") and opening-buttons.spec.ts. The gap is measured
// between the box of each button, and of each message line's box "menu-message", and the box of each shape in a cliff, deck,
// viaduct, near-tree or truss part; and between the buttons and the message themselves.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS, profile, PROFILES, SIX_SIZES, starsFor, worldPack } from '../../support/hook-m20';
import { openApp } from '../../support/loop';
import { usePackFixtureOn } from '../../support/m18-packs';
import { gap, partBoxes, scenery, swapProfile, type Rect } from './support/opening';

const build = useTestBuild();
const SOLID = ['cliff', 'deck', 'viaduct', 'near-tree', 'truss'];
/** The five states: the longest Continue label (a world level) and the three-line message are among them. */
const STATES = [
  { name: 'new', saved: PROFILES.fresh, ids: ['menu-play', 'menu-sandbox'] },
  { name: 'continue', saved: PROFILES.main10, ids: ['menu-continue', 'menu-play', 'menu-sandbox'] },
  { name: 'stars left, with help', saved: PROFILES.all31Helped2, ids: ['menu-message', 'menu-play', 'menu-sandbox'] },
  { name: 'three lines', saved: PROFILES.all39Helped2, ids: ['menu-message', 'menu-play', 'menu-sandbox'] },
  { name: 'Master builder', saved: PROFILES.all39, ids: ['menu-message', 'menu-play', 'menu-sandbox'] },
] as const;

async function expectFits(page: Page, ids: readonly string[], size: { width: number; height: number }, what: string) {
  await expect(scenery(page), what).toHaveCount(1);
  const solid: Rect[] = [];
  for (const part of SOLID) {
    const boxes = await partBoxes(page, part);
    if (part !== 'near-tree') expect(boxes.length, `${what}: a ${part}`).toBeGreaterThan(0);
    solid.push(...boxes);
  }
  const items: Rect[] = [];
  for (const id of ids) {
    await expect(byTestId(page, id), `${what}: ${id}`).toBeVisible();
    const b = (await byTestId(page, id).boundingBox())!;
    if (id !== 'menu-message') expect(Math.min(b.width, b.height), `${what}: ${id} is at least 44 x 44`).toBeGreaterThanOrEqual(43.9);
    items.push({ left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height, name: id });
  }
  const h1 = page.locator('[data-testid="main-menu"] h1');
  const t = (await h1.boundingBox())!;
  for (const r of [...items, { left: t.x, top: t.y, right: t.x + t.width, bottom: t.y + t.height, name: 'the title' }]) {
    expect(r.left >= -0.5 && r.top >= -0.5 && r.right <= size.width + 0.5 && r.bottom <= size.height + 0.5, `${what}: ${r.name} is on screen (${JSON.stringify(r)})`).toBe(true);
  }
  const close: string[] = [];
  items.forEach((a, i) => {
    for (const p of solid) if (gap(a, p) < 7.9) close.push(`${a.name} and ${p.name}: ${gap(a, p).toFixed(1)} px`);
    for (const b of items.slice(i + 1)) if (gap(a, b) < 7.9) close.push(`${a.name} and ${b.name}: ${gap(a, b).toFixed(1)} px`);
  });
  expect([...new Set(close)], `${what}: at least 8 px clear`).toEqual([]);
  // No text is cut off: nothing overflows its box, and every run of text is on screen and inside any box that clips it.
  const cut = await page.evaluate(() => {
    const out: string[] = [];
    const roots = document.querySelectorAll('[data-testid="main-menu"] :is(h1,button,[data-testid="menu-message"])');
    for (const root of roots) {
      if (!root.getClientRects().length) continue;
      for (const e of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
        if (!(e instanceof HTMLElement) || !e.clientWidth) continue;
        const s = getComputedStyle(e);
        if (s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1) out.push(`${e.textContent}: clipped across`);
        if (s.overflowY !== 'visible' && e.scrollHeight > e.clientHeight + 1) out.push(`${e.textContent}: clipped down`);
        if (e.tagName === 'BUTTON' && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)) out.push(`${e.textContent}: spills out of its button`);
      }
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent!.trim() || !n.parentElement!.getClientRects().length) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) if (r.left < -0.5 || r.right > innerWidth + 0.5) out.push(`${n.textContent}: off the screen`);
      }
    }
    return out;
  });
  expect(cut, `${what}: no text is cut off`).toEqual([]);
}

for (const size of SIX_SIZES) {
  test(`AC-M20-05: ${size.width} x ${size.height}: title, message and buttons on screen, 8 px clear of the scenery and each other, in all five states`, async ({ page }) => {
    await page.setViewportSize(size);
    await openApp(page, build.url());
    for (const s of STATES) {
      await swapProfile(page, s.saved);
      await expectFits(page, s.ids, size, s.name);
    }
  });
}

test('AC-M20-05: the longest label Continue can have fits too: "Bridges of the world 2 · Covered wooden truss", at all six sizes', async ({ page }) => {
  await usePackFixtureOn(page, worldPack(9));
  await openApp(page, build.url());
  await swapProfile(page, profile({ ...starsFor(MAIN_IDS, [1, 1]), 'world-fixture-1': [1, 1] }));
  await expect(byTestId(page, 'menu-continue'), 'fixture check').toContainText('Covered wooden truss');
  for (const size of SIX_SIZES) {
    await page.setViewportSize(size);
    await expect.poll(async () => Math.round((await scenery(page).locator('svg').first().boundingBox())?.width ?? 0)).toBe(size.width);
    await expectFits(page, ['menu-continue', 'menu-play', 'menu-sandbox'], size, `${size.width} x ${size.height}`);
  }
});

test('AC-M20-05: resizing and turning the screen redraws the scenery to fit and keeps the keyboard focus', async ({ page }) => {
  await page.setViewportSize(SIX_SIZES[0]);
  await openApp(page, build.url());
  await swapProfile(page, PROFILES.main10);
  await byTestId(page, 'menu-play').focus();
  for (const size of [SIX_SIZES[5], { width: 768, height: 1024 }, SIX_SIZES[1]]) {
    await page.setViewportSize(size);
    const what = `${size.width} x ${size.height}`;
    await expect
      .poll(async () => {
        const b = await scenery(page).locator('svg').first().boundingBox();
        return b ? Math.abs(b.x) + Math.abs(b.x + b.width - size.width) : 999;
      }, { message: `${what}: the scenery spans the screen` })
      .toBeLessThanOrEqual(3);
    await expect
      .poll(async () => {
        const truck = await partBoxes(page, 'truck');
        return truck.length > 0 && truck.every((r) => r.left >= -0.5 && r.right <= size.width + 0.5 && r.top >= 0 && r.bottom <= size.height + 0.5);
      }, { message: `${what}: the whole truck is on screen` })
      .toBe(true);
    await expect(byTestId(page, 'menu-play'), `${what}: focus stays`).toBeFocused();
    // Portrait isn't one of the six sizes, so the gaps are asked for in landscape only.
    if (size.width > size.height) await expectFits(page, ['menu-continue', 'menu-play', 'menu-sandbox'], size, what);
  }
});
