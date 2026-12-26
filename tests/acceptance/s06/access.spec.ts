// AC-S6-06: keyboard, screen reader, touch and layouts. S1's wide test font (tests/support/fonts.conf). Contract: see ./support.ts.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { screen } from '../../support/loop';
import { action, boot, cleared, entry, list, row, rows } from '../s01/ui';
import {
  backButton, box, bridges, buildDoor, carry, destroyDoor, heading, KEY, LONG, openACopy, record, remixButton,
  seedSaves, starterRow, useTestBuild, yourBridges,
} from './support';

const build = useTestBuild();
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
  test(`AC-S6-06: on entry the heading names the screen and Build it has focus, ${shown ? 'with' : 'without'} Carry on`, async ({ page }) => {
    await boot(page, build.url(), shown ? four() : seedSaves([{ name: 'Arch' }]), cleared);
    await fromMenu(page);
    await expect(heading(page)).toBeVisible();
    await expect(page.locator('[aria-labelledby], [aria-label]').filter({ has: buildDoor(page) }).first()).toHaveAccessibleName(/Sandbox/);
    await expect(carry(page)).toHaveCount(shown ? 1 : 0);
    await expect(buildDoor(page)).toHaveAccessibleName(/^Build it\b/);
    await keyboardFocus(buildDoor(page));
  });
}

test('AC-S6-06: Tab and Shift+Tab go Back, Carry on, Build it, Destroy it, Remix a level, the rows as seen, then Open a copy', async ({ page }) => {
  await boot(page, build.url(), four(), cleared);
  await fromMenu(page);
  await expect(rows(page)).toHaveCount(4);
  const order = [backButton(page), carry(page), buildDoor(page), destroyDoor(page), remixButton(page)];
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
  await expect(buildDoor(page)).toHaveAccessibleName(/^Build it\b/);
  await page.keyboard.press('Space');
  await page.keyboard.press('t');
  await page.keyboard.press('z');
  expect(await screen(page)).toBe('sandbox');
  await page.keyboard.press('Tab');
  await expect(destroyDoor(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => screen(page)).toBe('destroy');
});

test('AC-S6-06: every control is a native button, each row a named group, and disabled Remix a level says why', async ({ page }) => {
  await boot(page, build.url(), four());
  await list(page);
  for (const control of [carry(page), buildDoor(page), destroyDoor(page), remixButton(page), openACopy(page)]) {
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

    test(`AC-S6-06: ${size.name}: top bar, both doors, the Your bridges line and three rows fit before scrolling, centred`, async ({ page }) => {
      await boot(page, build.url(), four());
      await list(page);
      const parts: [string, Box][] = [];
      for (const [what, control] of [['Back', backButton(page)], ['heading', heading(page)], ['Carry on', carry(page)],
        ['Build it', buildDoor(page)], ['Destroy it', destroyDoor(page)], ['Your bridges', yourBridges(page)],
        ['Remix a level', remixButton(page)]] as const) parts.push([what, await onScreen(control, what)]);
      parts.push(['reason', await onScreen(page.getByText(/Earn a star first\. Help counts too\./), 'reason')]);
      const view = await box(bridges(page));
      expect(await bridges(page).evaluate(e => e.scrollTop)).toBe(0);
      for (const id of rowsNewestFirst.slice(0, 3)) {
        const at = await onScreen(row(page, id), id);
        expect(at.y + at.height, id + ' is inside the list').toBeLessThanOrEqual(view.y + view.height + 1);
        parts.push([id, at]);
      }
      const doors = parts.filter(([w]) => w === 'Build it' || w === 'Destroy it').map(([, b]) => b);
      expect(Math.abs(doors[0].y - doors[1].y)).toBeLessThanOrEqual(1);
      expect(doors[0].x + doors[0].width).toBeLessThanOrEqual(doors[1].x);
      for (const [i, [a, ab]] of parts.entries()) for (const [z, zb] of parts.slice(i + 1)) expect(meet(ab, zb), `${a} overlaps ${z}`).toBe(false);
      const min = Math.min(...parts.map(([, b]) => b.x));
      const max = Math.max(...parts.map(([, b]) => b.x + b.width));
      expect(max - min).toBeLessThanOrEqual(901);
      expect(Math.abs((max + min - size.width) / 2)).toBeLessThanOrEqual(2);
      expect(await page.evaluate(() => [...document.querySelectorAll('.screen.sandbox')].some(e => e.scrollHeight > e.clientHeight + 1)),
        'the screen itself does not scroll').toBe(false);
      expect(await sideways(page)).toEqual([]);
    });

    test(`AC-S6-06: ${size.name}: the list alone scrolls to row 100 and the starter, the doors and Carry on staying put`, async ({ page }) => {
      const data = seedSaves(Array.from({ length: 100 }, (_, i) => ({ name: 'Bridge ' + (i + 1) })));
      await boot(page, build.url(), { ...data, [KEY]: record('s100', 'build') }, cleared);
      await list(page);
      const fixed = [carry(page), buildDoor(page), destroyDoor(page)];
      const before = await Promise.all(fixed.map(c => onScreen(c, 'before')));
      await expect(rows(page)).toHaveCount(100);
      for (const [what, control] of [['row 100', action(rows(page).last(), /^delete/i)], ['Open a copy', openACopy(page)]] as const) {
        await control.scrollIntoViewIfNeeded();
        await onScreen(control, what);
      }
      expect(await bridges(page).evaluate(e => e.scrollTop), 'the list scrolled').toBeGreaterThan(0);
      expect(await Promise.all(fixed.map(c => onScreen(c, 'after')))).toEqual(before);
      expect(await sideways(page)).toEqual([]);
    });

    if (size.touch) {
      test(`AC-S6-06: ${size.name}: every button on the screen is at least 44 by 44`, async ({ page }) => {
        await boot(page, build.url(), four(), cleared);
        await list(page);
        const controls = [backButton(page), carry(page), buildDoor(page), destroyDoor(page), remixButton(page), openACopy(page)];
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
    const controls = [backButton(page), carry(page), buildDoor(page), destroyDoor(page), remixButton(page), openACopy(page)];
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
