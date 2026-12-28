// AC-S13-01 and 04: the Why did it break? card. Contract (docs/acceptance/S13-plain-words.md, Conventions):
//   data-testid destroy-why-card (as before), with in this order: a heading, one paragraph for each of
//   DestroyRoom.whyWords().lines, the figures paragraph (data-testid destroy-why-figures), and See it (destroy-see-it).
// No new test hooks. The words themselves are checked without a browser in why-words.test.ts.
import { expect, test, type Page } from '@playwright/test';
import type { EventKind, EventStrength } from '../../../src/core/event-plan';
import { contrastRatio } from '../../../src/render/looks';
import { useTestBuild } from '../../support/game';
import { IPAD_LANDSCAPE } from '../../support/touch';
import { choices, d, forces, press, scene, why, type Bridge } from '../s04/room';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

const AT_ONCE = "It broke at once, so there's no disaster moment to show. See it shows the estimate.";
const moment = 'A bridge that is fine for ordinary traffic can still break when';
const figure = (piece: string, mode: string, share: string, load: string, during: string, across: string) =>
  `${piece} failed in ${mode} at ${share} of its capacity (${load}) during ${during}, when the car's front wheels were ${across} across.`;

async function choosing(page: Page, kind: EventKind) {
  if (kind === 'quake') return;
  await press(page, 'disaster');
  await press(page, `pick-${kind}`);
}
async function opened(page: Page, kind: EventKind, strength: EventStrength, bridge: Bridge = 'starter') {
  await scene(page, build.url(), bridge);
  await choosing(page, kind);
  await why(page, strength);
}

/** The card's parts, top to bottom as they're in the document. */
const parts = (page: Page) => d(page, 'why-card').evaluate((el) => [...el.children].map((c) => {
  const box = c.getBoundingClientRect();
  return {
    tag: c.tagName.toLowerCase(), testid: c.getAttribute('data-testid'), text: c.textContent!.trim(),
    top: box.top, bottom: box.bottom, size: parseFloat(getComputedStyle(c).fontSize),
  };
}));

const CASES: [string, EventKind, EventStrength, string, string, string][] = [
  ['an earthquake', 'quake', 'severe', 'The road was stretched too far and snapped.',
    `The earthquake shook the ground under the supports while the bridge was carrying the car. ${moment} the ground moves.`,
    figure('Road member M5', 'tension', '100%', '120.0 kN against 120.0 kN', 'the earthquake', '81%')],
  ['a monster', 'monster', 'severe', 'The road was stretched too far and snapped.',
    `The monster thumped the road while the bridge was carrying the car. ${moment} it's hit this hard.`,
    figure('Road member M2', 'tension', '100%', '120.2 kN against 120.0 kN', "the monster's visit", '34%')],
  ['a rock fall', 'rock', 'severe', 'The road was stretched too far and snapped.',
    `Falling rocks hit the bridge while it was carrying the car. ${moment} it's hit this hard.`,
    figure('Road member M2', 'tension', '100%', '120.4 kN against 120.0 kN', 'the rock fall', '25%')],
  ['the meteor', 'rock', 'extreme', 'One of the upright pieces was squeezed too hard and gave way.',
    `A meteor hit the bridge while it was carrying the car. ${moment} it's hit this hard.`,
    figure('Wood member M24', 'compression', '101%', '90.6 kN against 90.0 kN', 'the meteor strike', '32%')],
];

for (const [name, kind, strength, happened, because, figures] of CASES) {
  test(`AC-S13-01: after ${name}, the card says what happened, why, then the figures`, async ({ page }) => {
    await opened(page, kind, strength);
    const panel = d(page, 'why-card');
    await expect(d(page, 'why-figures')).toHaveText(figures);
    const shown = await parts(page);
    expect(shown.map((p) => p.testid ?? p.tag)).toEqual(['h2', 'p', 'p', 'destroy-why-figures', 'destroy-see-it']);
    expect(shown.slice(0, 4).map((p) => p.text)).toEqual(['Why did it break?', happened, because, figures]);
    for (let i = 1; i < shown.length; i++) expect(shown[i].top, `part ${i + 1} is below part ${i}`).toBeGreaterThanOrEqual(shown[i - 1].bottom - 0.5);
    expect(shown[3].size, 'the figures are in smaller text').toBeLessThan(Math.min(shown[1].size, shown[2].size));
    // Back returns to the end card, which keeps today's words; See it works as today.
    await press(page, 'back');
    await expect(panel).toBeHidden();
    const end = d(page, 'card');
    await expect(end).toContainText(/\d+ of 24 pieces broke\./);
    await expect(end).not.toContainText(/kN|snapped|squeezed|thumped|shook|hit the bridge/);
    // A card's buttons ignore presses for a moment after it appears.
    await page.clock.runFor(550);
    await press(page, 'why');
    await press(page, 'see-it');
    await expect(panel).toBeHidden();
    expect((await forces(page))?.source).toBe('disaster');
  });
}

/** Today's card for a bridge that breaks on the first frame: a monster's visit, so the longest card. */
async function fits(page: Page, sizes: { width: number; height: number }[], first: boolean) {
  await page.setViewportSize(sizes[0]);
  if (first) await opened(page, 'monster', 'severe', 'instant');
  else await opened(page, 'quake', 'severe');
  await expect(d(page, 'see-it')).toBeFocused();
  await expect(d(page, 'why-figures')).toBeVisible();
  if (first) await expect(d(page, 'why-card')).toContainText(AT_ONCE);
  const read = await parts(page);
  expect(read.map((p) => p.testid ?? p.tag)).toEqual(['h2', 'p', 'p', ...(first ? ['p'] : []), 'destroy-why-figures', 'destroy-see-it']);
  for (const size of sizes) {
    await test.step(`${size.width} x ${size.height}`, async () => {
      await page.setViewportSize(size);
      await page.clock.runFor(200);
      const at = await d(page, 'why-card').evaluate((el) => {
        const box = el.getBoundingClientRect();
        const bar = document.querySelector('[data-testid="destroy-top"]')!.getBoundingClientRect();
        const figures = el.querySelector<HTMLElement>('[data-testid="destroy-why-figures"]')!;
        const see = el.querySelector('[data-testid="destroy-see-it"]')!.getBoundingClientRect();
        const rgb = (css: string) => (css.match(/[\d.]+/g) ?? []).map(Number);
        const hex = (c: number[]) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
        let back: Element | null = figures;
        while (back && (rgb(getComputedStyle(back).backgroundColor)[3] ?? 1) === 0) back = back.parentElement;
        const tops = [...el.children].map((c) => c.getBoundingClientRect().top);
        return {
          box: { left: box.left, right: box.right, top: box.top, bottom: box.bottom },
          hidden: el.scrollHeight - el.clientHeight,
          page: [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight],
          barBottom: bar.bottom,
          figures: figures.getBoundingClientRect().height,
          size: parseFloat(getComputedStyle(figures).fontSize),
          ink: hex(rgb(getComputedStyle(figures).color)),
          paper: hex(rgb(getComputedStyle(back!).backgroundColor)),
          see: { width: see.width, height: see.height },
          inOrder: tops.every((t, i) => i === 0 || t > tops[i - 1]),
        };
      });
      expect(at.figures).toBeGreaterThan(0);
      expect(at.hidden, 'no scrolling inside the card').toBeLessThanOrEqual(1);
      for (const over of at.page) expect(over, 'the page does not scroll').toBeLessThanOrEqual(0);
      expect(at.box.left).toBeGreaterThanOrEqual(0);
      expect(at.box.right).toBeLessThanOrEqual(size.width + 0.5);
      expect(at.box.bottom).toBeLessThanOrEqual(size.height + 0.5);
      expect(at.box.top, 'clear of the top bar').toBeGreaterThanOrEqual(at.barBottom - 0.5);
      expect(at.size).toBeGreaterThanOrEqual(11.5);
      expect(contrastRatio(at.ink, at.paper)).toBeGreaterThanOrEqual(4.5);
      expect(at.see.width).toBeGreaterThanOrEqual(43.5);
      expect(at.see.height).toBeGreaterThanOrEqual(43.5);
      expect(at.inOrder, 'read in the order shown').toBe(true);
    });
  }
}

const TOUCH = [IPAD_LANDSCAPE, { width: 1180, height: 820 }];
const LAPTOPS = [{ width: 1280, height: 720 }, { width: 1280, height: 800 }, { width: 1366, height: 768 }];
for (const [device, sizes, touch] of [['iPad', TOUCH, true], ['laptop', LAPTOPS, false]] as const) {
  test.describe(device, () => {
    test.use({ hasTouch: touch, viewport: sizes[0] });
    for (const first of [false, true]) {
      test(`AC-S13-04: ${device}: the ${first ? 'first-frame' : "starter's earthquake"} card fits, reads in order and can be used`, async ({ page }) => {
        expect(choices.instant.name, 'fixture: the first-frame bridge').toBe('Missing brace');
        await fits(page, sizes, first);
      });
    }
  });
}
