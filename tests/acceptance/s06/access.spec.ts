// AC-S6-06: keyboard, screen reader, touch and layouts. S1's wide test font (tests/support/fonts.conf). Contract: see ./support.ts.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { screen } from '../../support/loop';
import { action, boot, cleared, entry, list, row, rows } from '../s01/ui';
import {
  backButton, box, buildDoor, carry, heading, KEY, LONG, openACopy, record, remixButton,
  seedSaves, starterRow, useTestBuild, yourBridges,
} from './support';

// Revised 2026-12-29 (M27 slice B): no doors. Back, Carry on, the six places, Remix a level, the rows, Open a copy.
const build = useTestBuild();
const places = (p: Page) => ['sandbox', 'river', 'soft', 'gorge', 'wide', 'high'].map(s => p.getByTestId(`sandbox-site-${s}`));
test.use({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1 });

/** Three short names, newest first, then the 40-character one, which Carry on names. */
const four = () => ({ ...seedSaves([{ name: LONG }, { name: 'Arch' }, { name: 'Plank' }, { name: 'Span' }]), [KEY]: record('s1', 'destroy') });
const rowsNewestFirst = ['s4', 's3', 's2', 's1'];

async function keyboardFocus(button: Locator) {
  await expect(button).toBeFocused();
  await expect(button).toBeInViewport();
  expect(await button.evaluate(e => {
    const style = getComputedStyle(e);
    return e.matches('button:focus-visible') && (parseFloat(style.outlineWidth) > 0 || style.boxShadow !== 'none');
  })).toBe(true);
}

/** A row's buttons from top to bottom, then left to right. */
async function visual(item: Locator) {
  const all = await item.getByRole('button').all();
  const placed = await Promise.all(all.map(async b => ({ b, at: await box(b) })));
  return placed.sort((a, z) => (Math.abs(a.at.y - z.at.y) > 8 ? a.at.y - z.at.y : a.at.x - z.at.x)).map(p => p.b);
}

async function fromMenu(page: Page) {
  await entry(page).press('Enter');
  await expect.poll(() => screen(page)).toBe('sandbox');
}

for (const shown of [true, false]) {
  test(`AC-S6-06: on entry the heading names the screen and Ravine has focus, ${shown ? 'with' : 'without'} Carry on`, async ({ page }) => {
    await boot(page, build.url(), shown ? four() : seedSaves([{ name: 'Arch' }]), cleared);
    await fromMenu(page);
    await expect(heading(page)).toBeVisible();
    await expect(page.locator('[aria-labelledby], [aria-label]').filter({ has: buildDoor(page) }).first()).toHaveAccessibleName(/Where do you want to build/); // Revised 2026-12-29 (M27 slice B)
    await expect(carry(page)).toHaveCount(shown ? 1 : 0);
    await expect(buildDoor(page)).toHaveAccessibleName(/Ravine/); // Revised 2026-12-29 (M27 slice B)
    await keyboardFocus(buildDoor(page));
  });
}

test('AC-S6-06: Tab and Shift+Tab go Back, Carry on, the places, Remix a level, the rows as seen, then Open a copy', async ({ page }) => {
  await boot(page, build.url(), four(), cleared);
  await fromMenu(page);
  await expect(rows(page)).toHaveCount(4);
  const order = [backButton(page), carry(page), ...places(page), remixButton(page)];
  for (const id of rowsNewestFirst) order.push(...await visual(row(page, id)));
  order.push(openACopy(page));
  await keyboardFocus(buildDoor(page));
  await page.keyboard.press('Shift+Tab');
  await keyboardFocus(carry(page));
  await page.keyboard.press('Shift+Tab');
  await keyboardFocus(order[0]);
  for (const button of order.slice(1)) {
    await page.keyboard.press('Tab');
    await keyboardFocus(button);
  }
  for (const button of order.slice(0, -1).reverse()) {
    await page.keyboard.press('Shift+Tab');
    await keyboardFocus(button);
  }
});

test('AC-S6-06: Space presses nothing and game keys stay inactive, while Enter activates', async ({ page }) => {
  await boot(page, build.url(), four(), cleared);
  await fromMenu(page);
  await expect(buildDoor(page)).toHaveAccessibleName(/Ravine/); // Revised 2026-12-29 (M27 slice B)
  await page.keyboard.press('Space');
  await page.keyboard.press('t');
  await page.keyboard.press('z');
  expect(await screen(page)).toBe('sandbox');
  await page.keyboard.press('Tab');
  await expect(places(page)[1]).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => screen(page)).toBe('build');
});

test('AC-S6-06: every control is a native button, each row a named group, and disabled Remix a level says why', async ({ page }) => {
  await boot(page, build.url(), four());
  await list(page);
  for (const control of [carry(page), ...places(page), remixButton(page), openACopy(page)]) {
    await expect(control).toBeVisible();
    expect(await control.evaluate(e => e.tagName)).toBe('BUTTON');
  }
  for (const id of rowsNewestFirst) await expect(row(page, id)).toHaveAccessibleName(/\S/);
  await expect(starterRow(page)).toHaveAccessibleName(/^Starter bridge/);
  await expect(remixButton(page)).toBeDisabled();
  await expect(remixButton(page)).toHaveAccessibleDescription(/Earn a star first\. Help counts too\./);
});

const SIZES = [
  { name: 'iPad 1024 x 768', width: 1024, height: 768, touch: true },
  { name: 'iPad 1180 x 820', width: 1180, height: 820, touch: true },
  { name: 'laptop 1280 x 800', width: 1280, height: 800, touch: false },
  { name: 'laptop 1366 x 768', width: 1366, height: 768, touch: false },
  { name: 'laptop 1280 x 720', width: 1280, height: 720, touch: false },
];

type Box = { x: number; y: number; width: number; height: number };
const meet = (a: Box, b: Box) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;

/** Wholly on screen, and nothing covers its middle. */
async function onScreen(control: Locator, what: string) {
  await expect(control).toBeInViewport({ ratio: 0.99 });
  expect(await control.evaluate(e => {
    const r = e.getBoundingClientRect();
    return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) || (e as HTMLButtonElement).disabled;
  }), what + ' is not covered').toBe(true);
  return box(control);
}

const sideways = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('html, .screen.sandbox, [data-testid=sandbox-bridges]')]
  .filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.className || e.tagName));

for (const size of SIZES) {
  test.describe(size.name, () => {
    // The criterion's own sizes: DPR 2 for the iPads, 1 for the laptops.
    test.use({ viewport: { width: size.width, height: size.height }, hasTouch: size.touch, deviceScaleFactor: size.touch ? 2 : 1 });

    test(`AC-S6-06: ${size.name}: the top bar and the six places fit before scrolling, and Your centred, are reached by scrolling`, async ({ page }) => {
      await boot(page, build.url(), four());
      await list(page);
      const parts: [string, Box][] = [];
      for (const [what, control] of [['Back', backButton(page)], ['heading', heading(page)], ['Carry on', carry(page)]] as const)
        parts.push([what, await onScreen(control, what)]);
      for (const [i, place] of places(page).entries()) parts.push([`place ${i + 1}`, await onScreen(place, `place ${i + 1}`)]);
      for (const [i, [a, ab]] of parts.entries()) for (const [z, zb] of parts.slice(i + 1)) expect(meet(ab, zb), `${a} overlaps ${z}`).toBe(false);
      for (const [what, control] of [['Your bridges', yourBridges(page)], ['Remix a level', remixButton(page)],
        ['reason', page.getByText(/Earn a star first\. Help counts too\./)], ...rowsNewestFirst.slice(0, 3).map(id => [id, row(page, id)] as const)] as const) {
        await control.scrollIntoViewIfNeeded();
        await onScreen(control, what);
      }
      expect(await sideways(page)).toEqual([]);
    });

    test(`AC-S6-06: ${size.name}: row 100 and the starter can be reached`, async ({ page }) => {
      const data = seedSaves(Array.from({ length: 100 }, (_, i) => ({ name: 'Bridge ' + (i + 1) })));
      await boot(page, build.url(), { ...data, [KEY]: record('s100', 'build') }, cleared);
      await list(page);
      await expect(rows(page)).toHaveCount(100);
      for (const [what, control] of [['row 100', action(rows(page).last(), /^delete/i)], ['Open a copy', openACopy(page)]] as const) {
        await control.scrollIntoViewIfNeeded();
        await onScreen(control, what);
      }
      expect(await sideways(page)).toEqual([]);
    });

    if (size.touch) {
      test(`AC-S6-06: ${size.name}: every button on the screen is at least 44 by 44`, async ({ page }) => {
        await boot(page, build.url(), four(), cleared);
        await list(page);
        const controls = [backButton(page), carry(page), ...places(page), remixButton(page), openACopy(page)];
        for (const id of rowsNewestFirst) controls.push(...await row(page, id).getByRole('button').all());
        expect(controls.length).toBeGreaterThanOrEqual(18);
        for (const control of controls) {
          const { width, height } = await box(control);
          expect(Math.min(width, height), await control.innerText()).toBeGreaterThanOrEqual(44);
        }
      });
    }
  });
}

test.describe('iPad portrait 768 x 1024', () => {
  test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true, deviceScaleFactor: 2 });

  test('AC-S6-06: portrait: every control can be reached and nothing is cut off sideways', async ({ page }) => {
    await boot(page, build.url(), four(), cleared);
    await list(page);
    const controls = [backButton(page), carry(page), ...places(page), remixButton(page), openACopy(page)];
    for (const id of rowsNewestFirst) controls.push(...await row(page, id).getByRole('button').all());
    for (const control of controls) {
      await expect(control).toBeVisible();
      await control.scrollIntoViewIfNeeded();
      const at = await onScreen(control, await control.innerText());
      expect(at.x).toBeGreaterThanOrEqual(0);
      expect(at.x + at.width).toBeLessThanOrEqual(768);
    }
    expect(await sideways(page)).toEqual([]);
  });
});
