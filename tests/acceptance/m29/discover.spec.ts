// M29 part B on screen: the four cards and the Golden Gate as it opens (criteria in docs/acceptance/M29-golden-gate.md).
// Contract on top of golden-gate.test.ts: the M26 test ids unchanged. `discover-card` matches four cards, each with a
// `.discover-picture`. The Golden Gate's is the drawing Suspension's card had before M29 (tests/fixtures/m29/golden-gate-card.svg).
// The About panel is `discover-about`, the name as its heading and one <p> per line.
import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { openApp, runTest, screen } from '../../support/loop';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
const SIZES = [{ width: 1366, height: 768 }, { width: 1280, height: 720 }, { width: 1180, height: 820 }, { width: 1024, height: 768 }];
const CARDS = [
  ['Sydney Harbour Bridge', 'Sydney, Australia'], ['Brooklyn Bridge', 'New York, USA'],
  ['Bandra-Worli Sea Link', 'Mumbai, India'], ['Golden Gate Bridge', 'San Francisco, USA'],
] as const;
const GATE = 'Golden Gate Bridge';
// Revised 2026-12-30 (B-096: your notes and things to try).
const ABOUT = [
  'Where: San Francisco, USA',
  'Built: 1933 to 1937',
  'Type: suspension bridge. The road hangs from long cables draped over two tall towers.',
  'How it works: the road hangs from upright “hangers” on two big curved cables over the towers. A stiff steel frame (a “truss”) shares each vehicle’s weight between hangers.',
  'Why the arch: an old fort stands at the San Francisco end. The arch carries the road over it, so the fort could stay.',
  'Try this:',
  'Simplified: far smaller, with 14 hangers instead of 250 pairs.',
];
const TRIES = [
  'Take out the middle cable and the hangers under it. A car crosses, but a truck falls.',
  'Take out just one hanger near the middle. Even a car falls.',
];

const card = (page: Page, name: string) => byTestId(page, 'discover-card').filter({ hasText: name });
async function toChooser(page: Page) {
  await openApp(page, build.url());
  await byTestId(page, 'menu-discover').click();
  await byTestId(page, 'discover-splash-close').click();
}

/** The colours just inside a card picture's frame (clear of the card's number, top left). */
async function frameColours(page: Page, name: string) {
  const png = (await card(page, name).locator('.discover-picture').screenshot()).toString('base64');
  return page.evaluate(async (png) => {
    const image = new Image();
    image.src = `data:image/png;base64,${png}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    const [w, h] = [image.width, image.height];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0);
    return [[w - 5, 5], [Math.round(w / 2), 4], [4, h - 8], [w - 5, h - 8]].map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data.slice(0, 3)]);
  }, png);
}

test('AC-M29-04: four cards in one row, each with its own picture, opening by mouse and keyboard', async ({ page }) => {
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await toChooser(page);
    const cards = byTestId(page, 'discover-card');
    await expect(cards).toHaveCount(4);
    await expect(byTestId(page, 'discover-screen')).not.toContainText('Coming soon');
    const tops: number[] = [];
    for (const [i, [name, place]] of CARDS.entries()) {
      await expect(cards.nth(i)).toContainText(name);
      await expect(cards.nth(i)).toContainText(place);
      const box = (await cards.nth(i).boundingBox())!;
      tops.push(box.y);
      expect(box.x, `${size.width}: ${name}`).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, `${size.width}: ${name}`).toBeLessThanOrEqual(size.width);
      expect(box.y + box.height, `${size.width}: ${name}`).toBeLessThanOrEqual(size.height);
      const cut = await cards.nth(i).evaluate((c) =>
        [c, ...c.querySelectorAll<HTMLElement>('span')].filter((e) => (e as HTMLElement).clientWidth > 0 && e.scrollWidth > (e as HTMLElement).clientWidth + 1).map((e) => e.textContent));
      expect(cut, `${size.width}: nothing cut off on ${name}`).toEqual([]);
    }
    for (const y of tops) expect(Math.abs(y - tops[0]), `${size.width}: one row`).toBeLessThan(2);
  }

  const pictures = await byTestId(page, 'discover-card').locator('.discover-picture').evaluateAll((es) => es.map((e) => e.innerHTML));
  expect(pictures).toHaveLength(4);
  expect(new Set(pictures).size, 'no two pictures are the same').toBe(4);
  const want = await page.evaluate((svg) => {
    const box = document.createElement('div');
    box.innerHTML = svg;
    return box.querySelector('svg')!.innerHTML;
  }, fs.readFileSync('tests/fixtures/m29/golden-gate-card.svg', 'utf8'));
  expect(pictures[3], 'the drawing Suspension had').toBe(want);
  // It fills its frame. Fixture check: Sydney's has white card at the same places.
  expect(Math.min(...(await frameColours(page, CARDS[0][0]))[0]), 'fixture check: white').toBeGreaterThan(240);
  for (const c of await frameColours(page, GATE)) expect(Math.min(...c), `not white: ${c}`).toBeLessThan(240);

  for (const [name] of CARDS) {
    for (const how of ['mouse', 'Enter']) {
      if (how === 'mouse') await card(page, name).click();
      else await card(page, name).press(how);
      await expect.poll(() => screen(page), { message: `${name} by ${how}` }).toBe('build');
      await expect(byTestId(page, 'level-title')).toContainText(name);
      await byTestId(page, 'levels-button').click();
    }
  }
});

test.describe('touch', () => {
  test.use({ ...IPAD, viewport: IPAD_LANDSCAPE });

  test('AC-M29-04: each of the four cards opens its bridge by touch', async ({ page }) => {
    await toChooser(page);
    await expect(byTestId(page, 'discover-card')).toHaveCount(4);
    const fingers = await Fingers.on(page);
    for (const [name] of CARDS) {
      const box = (await card(page, name).boundingBox())!;
      await fingers.tap({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
      await expect.poll(() => screen(page), { message: name }).toBe('build');
      await expect(byTestId(page, 'level-title')).toContainText(name);
      await byTestId(page, 'levels-button').click();
    }
  });
});

test('AC-M29-07: it opens built with its About words, the view shows it all, and it restores, crosses and exports (AC-M29-08 name)', async ({ page }) => {
  const panel = byTestId(page, 'discover-about');
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await toChooser(page);
    await card(page, GATE).click();
    await expect(panel.locator('h2')).toHaveText(GATE);
    await expect(panel.locator('p')).toHaveText(ABOUT);
    await expect(panel.locator('li')).toHaveText(TRIES);
    expect(await panel.evaluate((e) => e.scrollHeight - e.clientHeight), `${size.width}: no scrolling`).toBeLessThanOrEqual(1);
    const box = (await panel.boundingBox())!;
    expect(box.width, `${size.width}: width`).toBeLessThanOrEqual(340);
    expect(box.x + box.width).toBeLessThanOrEqual(size.width);
    expect(box.y + box.height, `${size.width}: on screen`).toBeLessThanOrEqual(size.height);
    expect(await panel.evaluate((p) => p.scrollHeight - p.clientHeight), `${size.width}: no scrolling`).toBeLessThanOrEqual(1);
    for (const id of ['material-road', 'test-start']) {
      const control = (await byTestId(page, id).boundingBox())!;
      expect(box.y, `${size.width}: clear of ${id}`).toBeGreaterThanOrEqual(control.y + control.height);
    }
    await byTestId(page, 'discover-about-close').click();
    await expect(panel).toBeHidden();
    // Both banks' edges, both tower tops and the whole fort arch are on the canvas, with nothing over them.
    const points = [[0, 0], [40, 0], [6, 9.5], [28, 9.5], [34, -3], [35, -1.5], [37, -1], [39, -1.5], [40, -3]];
    const under = await page.evaluate((points) => points.map(([x, y]) => {
      const at = window.__bridgeTest!.worldToScreen({ x, y });
      return document.elementFromPoint(at.x, at.y)?.tagName ?? null;
    }), points);
    expect(under, `${size.width}: on screen`).toEqual(points.map(() => 'CANVAS'));
  }

  const members = async () => (await design(page)).members.length;
  expect(await members()).toBe(143);
  await expect(byTestId(page, 'level-title')).toContainText('Discover');
  await expect(byTestId(page, 'level-title')).toContainText(GATE);
  await expect(page.locator('.hud')).toContainText('$32,880');
  // Revised 2026-12-30 (S20: a famous bridge has Help; the user agreed)
  await expect(byTestId(page, 'help-button')).toBeVisible();
  await expect(byTestId(page, 'hint-button')).toBeHidden();
  for (const m of ['road', 'wood', 'steel', 'cable']) await expect(byTestId(page, `material-${m}`)).toBeEnabled();
  await expect(byTestId(page, 'vehicle-picker')).toHaveValue('heavy-truck');

  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-everything').click();
  expect(await members(), 'fixture check: pieces cleared').toBeLessThan(143);
  await byTestId(page, 'discover-restore').click();
  expect(await members()).toBe(143);

  // Export after Restore: cancelling it leaves Clear disabled today (not M29's doing).
  await byTestId(page, 'discover-export').click();
  await expect(byTestId(page, 'destroy-copy-name')).toHaveValue(`${GATE} copy 1`);
  await byTestId(page, 'destroy-copy-cancel').click();

  const result = await runTest(page);
  expect(result.outcome).toBe('win');
  await expect(byTestId(page, 'result-cost')).toContainText('$32,880');
  await expect(byTestId(page, 'result-best')).toHaveText('Highest stress 55%');
  for (const id of ['result-stars', 'result-next', 'result-thresholds']) await expect(byTestId(page, id)).toBeHidden();
  await byTestId(page, 'result-levels').click();
  await expect(byTestId(page, 'discover-card')).toHaveCount(4);
});
