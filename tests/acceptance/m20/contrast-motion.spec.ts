// M20c2 acceptance: contrast and motion, both screens (AC-M20-14). The colours are read from the page; the WCAG ratio is worked out here.
//
// Contract (docs/acceptance/M20-visual-redesign.md, "Conventions (M20c)"): each word's background is its nearest ancestor with an
// opaque background colour (or an opaque gradient, every stop), or the dark edge of its letters (-webkit-text-stroke, else the first
// text-shadow). ASSUMED test ID for the closed row's dots: "level-pack-dot" with data-filled.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { PROFILES, profile, starsFor, MAIN_IDS, worldPack, worldPackIds, type SavedProfile } from '../../support/hook-m20';
import { openMenu, openSelect, picturesShown, scenerySvg, scrollToTop, settled, tile, hiddenBy } from './support/selector-page';

const build = useTestBuild();
const MAIN4 = PROFILES.main4;
const GOLDEN = profile({ ...starsFor(MAIN_IDS, [1, 1]), 'stronger-stuff': [1, 3] });

type Rgba = [number, number, number, number];
/** A computed colour: rgb(), rgba() or color(srgb …). */
function parse(c: string): Rgba {
  const n = (c.match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number);
  if (c.startsWith('color(srgb')) return [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1];
  if (!c.startsWith('rgb')) throw new Error(`a colour this test can't read: ${c}`);
  return [n[0], n[1], n[2], n[3] ?? 1];
}
const luminance = ([r, g, b]: Rgba) => {
  const [x, y, z] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * x + 0.7152 * y + 0.0722 * z;
};
function ratio(fg: string, bg: string): number {
  const b = parse(bg);
  const f = parse(fg);
  const over = f.map((v, i) => (i < 3 ? v * f[3] + b[i] * (1 - f[3]) : 1)) as Rgba;
  const [hi, lo] = [luminance(over), luminance(b)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

interface Word {
  text: string;
  colour: string;
  against: string[];
  opacity: number;
}
/** Every visible piece of text on the screen `testId`, with its colour and what it must stand out from. */
const words = (page: Page, testId: string): Promise<Word[]> =>
  page.evaluate((id) => {
    const out: { text: string; colour: string; against: string[]; opacity: number }[] = [];
    const root = document.querySelector(`[data-testid="${id}"]`)!;
    const alpha = (c: string) => {
      const n = c.match(/[\d.]+/g) ?? [];
      return c.startsWith('rgb') ? Number(n[3] ?? 1) : c.startsWith('color(') && c.includes('/') ? Number(n[n.length - 1]) : 1;
    };
    const backgrounds = (el: Element): string[] => {
      for (let a: Element | null = el; a; a = a.parentElement) {
        const s = getComputedStyle(a);
        const stops = s.backgroundImage.includes('gradient') ? (s.backgroundImage.match(/(rgba?|color)\([^)]*\)/g) ?? []) : [];
        if (stops.length && stops.every((c) => alpha(c) === 1)) return stops;
        if (alpha(s.backgroundColor) === 1) return [s.backgroundColor];
      }
      return [];
    };
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement!;
      const text = (n.textContent ?? '').trim();
      const box = el.getBoundingClientRect();
      if (!text || el.closest('[data-testid="screen-scenery"], style, title, desc') || box.width < 2 || box.height < 2) continue;
      const s = getComputedStyle(el);
      if (s.visibility !== 'visible') continue;
      let opacity = 1;
      for (let a: Element | null = el; a; a = a.parentElement) opacity *= Number(getComputedStyle(a).opacity);
      const svg = el instanceof SVGElement;
      const colour = svg ? s.fill : s.color;
      const edge =
        parseFloat(s.getPropertyValue('-webkit-text-stroke-width')) > 0
          ? s.getPropertyValue('-webkit-text-stroke-color')
          : svg && s.stroke !== 'none'
            ? s.stroke
            : null;
      let against = edge ? [edge] : backgrounds(el);
      // A heading over the scenery may draw its edge with shadows.
      if (!edge && el.closest('h1, h2') && s.textShadow !== 'none' && !against.length) against = (s.textShadow.match(/(rgba?|color)\([^)]*\)/g) ?? []).slice(0, 1);
      out.push({ text, colour, against, opacity });
    }
    return out;
  }, testId);

async function expectReadable(page: Page, testId: string, mustHave: RegExp[]) {
  const all = await words(page, testId);
  for (const re of mustHave) expect(all.map((w) => w.text).join(' | '), 'fixture check: the words measured').toMatch(re);
  const faults: string[] = [];
  for (const w of all) {
    if (w.opacity < 1) faults.push(`"${w.text}" is faded (opacity ${w.opacity}): write it in a solid colour`);
    else if (!w.against.length) faults.push(`"${w.text}" has no solid background or dark edge`);
    else {
      const worst = Math.min(...w.against.map((b) => ratio(w.colour, b)));
      if (worst < 4.5) faults.push(`"${w.text}" is ${worst.toFixed(2)}:1 (${w.colour} on ${w.against.join(', ')})`);
    }
  }
  expect(faults).toEqual([]);
}

/** Border colour and the background behind (the element's own). */
const borderOn = (page: Page, id: string) =>
  tile(page, id).evaluate((el) => {
    const s = getComputedStyle(el);
    return { width: parseFloat(s.borderTopWidth), style: s.borderTopStyle, border: s.borderTopColor, outline: s.outlineColor, face: s.backgroundColor };
  });

test('AC-M20-14: the opening: every word at least 4.5:1, for a returning player and with every level passed', async ({ page }) => {
  await openMenu(page, build.url(), { save: MAIN4 });
  await expect(scenerySvg(page), 'fixture check: the new opening').toHaveAttribute('data-light', 'morning');
  await expectReadable(page, 'main-menu', [/Build/, /Create/]); // Revised 2026-12-29 (M27 slice B)
  await page.evaluate((text) => localStorage.setItem('bridge-game.progress', text), JSON.stringify(PROFILES.all31Helped2));
  await page.reload();
  await expect(byTestId(page, 'menu-message')).toBeVisible();
  await expectReadable(page, 'main-menu', [/Build/, /help/]); // Revised 2026-12-29 (M27 slice B)
});

for (const [light, save, locked, must] of [
  ['morning', MAIN4, 'cable-stays', [/Choose a level/, /First bridges/, /River crossing/, /Not played yet/, /You have 4 of 8/]],
  ['golden', GOLDEN, 'stone-viaduct', [/10\/10 complete/, /Stone arch/, /Earned with help/, /Bridge book/]],
] as const satisfies readonly (readonly [string, SavedProfile, string, readonly RegExp[]])[]) {
  test(`AC-M20-14: the level selection, ${light}: words at least 4.5:1; a locked card's border and the purple outline at least 3:1`, async ({ page }) => {
    await openSelect(page, build.url(), { save });
    await expect(scenerySvg(page)).toHaveAttribute('data-light', light);
    await picturesShown(page);
    await expectReadable(page, 'level-select', [...must]);
    const lock = await borderOn(page, locked);
    expect(lock.width, 'a locked card has a border').toBeGreaterThan(0);
    expect(lock.style).not.toBe('none');
    expect(ratio(lock.border, lock.face), `${lock.border} on ${lock.face}`).toBeGreaterThanOrEqual(3);
    const next = page.locator('[data-testid="level-tile"]:has([data-testid="level-next"])');
    await expect(next).toHaveCount(1);
    const face = await next.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(ratio('rgb(90, 45, 130)', face), `the purple outline on ${face}`).toBeGreaterThanOrEqual(3);
  });
}

test("AC-M20-14: the closed row's filled dots are at least 3:1 against what they sit on", async ({ page }) => {
  await openSelect(page, build.url(), { save: MAIN4 });
  const dot = page.locator('[data-testid="level-pack-dot"][data-filled="true"]');
  await expect(dot).toHaveCount(4);
  const paint = await dot.first().evaluate((el) => {
    const own = getComputedStyle(el).backgroundColor;
    let behind = '';
    for (let a = el.parentElement; a && !behind; a = a.parentElement) {
      const c = getComputedStyle(a).backgroundColor;
      if (!c.startsWith('rgba') && c !== 'transparent') behind = c;
    }
    return { own, behind };
  });
  expect(parse(paint.own)[3], 'a filled dot is filled').toBe(1);
  expect(ratio(paint.own, paint.behind), `${paint.own} on ${paint.behind}`).toBeGreaterThanOrEqual(3);
});

/** Nothing animating, and two screenshots a while apart the same. */
async function expectStill(page: Page, where: string): Promise<Buffer> {
  await page.mouse.move(1, 1);
  await page.clock.runFor(1500); // let anything from arriving on the screen finish
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => document.getAnimations().length), `${where}: running animations or transitions`).toBe(0);
  const a = await page.screenshot();
  await page.clock.runFor(1700);
  await page.waitForTimeout(400);
  const b = await page.screenshot();
  expect(a.equals(b), `${where}: nothing moves by itself`).toBe(true);
  return a;
}

for (const [light, save] of [
  ['morning', MAIN4],
  ['golden', GOLDEN],
] as const) {
  test(`AC-M20-14: nothing on either screen moves by itself, and reduced motion looks the same (${light})`, async ({ page }) => {
    await openMenu(page, build.url(), { save });
    await expect(scenerySvg(page), 'fixture check: the new opening').toHaveAttribute('data-light', 'morning');
    for (const screenName of ['main-menu', 'level-select'] as const) {
      if (screenName === 'level-select') {
        await byTestId(page, 'menu-play').click();
        await expect(scenerySvg(page)).toHaveAttribute('data-light', light);
        await picturesShown(page);
      }
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const moving = await expectStill(page, screenName);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const reduced = await expectStill(page, `${screenName}, reduced motion`);
      expect(reduced.equals(moving), `${screenName} looks the same with reduced motion`).toBe(true);
    }
  });
}

test('AC-M20-14: with reduced motion, scrolling a card into view is instant', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openSelect(page, build.url(), { world: worldPack(9), save: profile(starsFor(MAIN_IDS, [1, 1])), size: { width: 1024, height: 690 } });
  await picturesShown(page);
  const last = tile(page, worldPackIds(9)[8]);
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await scrollToTop(page);
  await settled(page, last);
  expect(await hiddenBy(last), 'fixture check: the last card needs scrolling into view').toBeGreaterThan(0.5);
  // Focus and measure in the same task: a smooth scroll wouldn't have moved yet.
  const moved = await last.evaluate((el) => {
    (el as HTMLElement).focus();
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, height: window.innerHeight };
  });
  expect(moved.bottom, 'on screen at once').toBeLessThanOrEqual(moved.height + 0.5);
  expect(moved.top).toBeGreaterThanOrEqual(-0.5);
});
