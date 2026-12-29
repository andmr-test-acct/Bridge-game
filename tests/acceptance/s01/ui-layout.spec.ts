import { expect, test, type Locator, type Page } from '@playwright/test';
import { deltaE2000 } from '../../../src/render/looks';
import { STRESS_COLOURS } from '../../../src/render/stress-colours';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import { barFaults } from '../m20/support/test-run';
import { barBox, bottom, contextOf, controlBoxes, cutOff, expectSame, hudBox, IPAD_AIR, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, meet, press, right } from '../m20/support/toolbar';
import { FIRST, reference } from '../m22/support/saves';
import { action, back, boot, cleared, confirmDelete, dialog, entry, remix, inBuild, list, nameBox, openHook, rows, seed, source, submit, twins } from './ui';

const build = useTestBuild();
const wide = 'W'.repeat(40);
const ordinary = 'My stone arch with forty characters in i';
const grape = 'rgb(90, 45, 130)';
test.describe.configure({ timeout: 20_000 });

// Measure the contents, including off-screen rows, in CSS pixels. Vertical scrolling
// is allowed inside the panel. A clipped child must not pass just because its parent fits.
async function fits(root: Locator, touch: boolean) {
  await expect(root).toBeVisible();
  // M20a's colour comparison, on the new surfaces only.
  if (await root.getAttribute('data-testid') !== 'result-panel') {
    const colours = await root.evaluate(e => {
      const nodes = e.matches('[data-testid=main-menu]') ? [...e.querySelectorAll('button')] : [e, ...e.querySelectorAll('*')];
      return [...new Set(nodes.filter(n => n.checkVisibility()).flatMap(n => {
        const s = getComputedStyle(n);
        return [s.color, s.backgroundColor, s.borderTopColor];
      }))];
    });
    for (const c of colours) {
      if (c.endsWith(', 0)')) continue;
      const hex = '#' + (c.match(/[0-9]+/g) ?? []).slice(0, 3).map(n => Number(n).toString(16).padStart(2, '0')).join('');
      for (const stress of [STRESS_COLOURS.ok, STRESS_COLOURS.warn])
        expect(deltaE2000(hex, stress), c + ' too close to ' + stress).toBeGreaterThanOrEqual(10);
    }
  }
  const issues = await root.evaluate((box, touch) => {
    const errors: string[] = [];
    const outer = box.getBoundingClientRect();
    if (outer.left < -0.5 || outer.top < -0.5 || outer.right > innerWidth + 0.5 || outer.bottom > innerHeight + 0.5)
      errors.push('off screen');
    const shown = (e: Element) => !e.closest('svg, [data-testid=screen-scenery]') && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().width > 1;
    const nodes = [...box.querySelectorAll<HTMLElement>('*')].filter(shown);
    const targets: DOMRect[] = [];
    const scrolls = /^(auto|scroll|overlay|hidden)$/;
    // Revised 2026-12-25 (controls scrolled out of a list's view can't be touched; check only what's visible; the user agreed)
    // The same clipping applies to text overlap and outside-panel checks.
    const visibleRect = (r: DOMRect, firstAncestor: Element | null) => {
      let { left, right, top, bottom } = r;
      for (let parent = firstAncestor; parent; parent = parent.parentElement) {
        const { overflowX, overflowY } = getComputedStyle(parent);
        if (!scrolls.test(overflowX) && !scrolls.test(overflowY)) continue;
        const bounds = parent.getBoundingClientRect();
        if (scrolls.test(overflowX)) {
          const start = bounds.left + parent.clientLeft;
          left = Math.max(left, start);
          right = Math.min(right, start + parent.clientWidth);
        }
        if (scrolls.test(overflowY)) {
          const start = bounds.top + parent.clientTop;
          top = Math.max(top, start);
          bottom = Math.min(bottom, start + parent.clientHeight);
        }
      }
      if (left >= right || top >= bottom) return null;
      return DOMRect.fromRect({ x: left, y: top, width: right - left, height: bottom - top });
    };
    for (const e of [box, ...nodes]) {
      const tag = e.tagName + ' ' + e.textContent?.trim().slice(0, 30);
      if (e.clientWidth && e.scrollWidth > e.clientWidth + 1 && !e.matches('input')) errors.push(tag + ' overflows horizontally');
      if (e.clientHeight && e.scrollHeight > e.clientHeight + 1 && /hidden|clip/.test(getComputedStyle(e).overflowY)) errors.push(tag + ' clipped');
      if (!e.matches('button, input, select, [role=button], [role=radio]')) continue;
      const target = e instanceof HTMLInputElement && e.type === 'radio' ? e.labels?.[0] ?? e : e;
      const r = target.getBoundingClientRect();
      if (touch && Math.min(r.width, r.height) < 43.5) errors.push(tag + ' too small');
      if (r.left < outer.left - 1 || r.right > outer.right + 1) errors.push(tag + ' outside panel');
      const visible = visibleRect(r, target.parentElement);
      if (!visible) continue;
      if (targets.some(t => t.left < visible.right - 0.5 && visible.left < t.right - 0.5 &&
        t.top < visible.bottom - 0.5 && visible.top < t.bottom - 0.5))
        errors.push(tag + ' overlaps another control');
      targets.push(visible);
    }
    // M20 rotates the decorative letters separately. Use the two whole boards
    // for collision checks with the menu text.
    const ink = [...box.querySelectorAll('[data-testid=title-board]')].map(b => b.getBoundingClientRect());
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const parent = n.parentElement!;
      if (!n.textContent?.trim() || !shown(parent) || parent.closest('svg,select,[data-testid=title-board]')) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const rect of range.getClientRects()) {
        if (rect.width < 1) continue;
        const r = visibleRect(rect, parent);
        if (!r) continue;
        if (r.left < outer.left - 1 || r.right > outer.right + 1) errors.push('text outside: ' + n.textContent);
        if (ink.some(t => t.left < r.right - 1 && r.left < t.right - 1 && t.top < r.bottom - 1 && r.top < t.bottom - 1))
          errors.push('text overlap: ' + n.textContent);
        ink.push(r);
      }
    }
    return errors.slice(0, 8);
  }, touch);
  expect(issues).toEqual([]);
}

async function reachable(button: Locator) {
  await button.scrollIntoViewIfNeeded();
  await expect(button).toBeInViewport({ ratio: 0.99 });
  expect(await button.evaluate(e => {
    const b = e.getBoundingClientRect();
    return e.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2));
  }), 'topmost at the point of activation').toBe(true);
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW, IPAD_AIR]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));
    const hit = (b: Locator) => view.touch ? b.tap() : b.click();

    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-S1-22: ${view.name} opening, 100 rows, wrapping, rename, confirmation and long warning`, async ({ page }) => {
      const data = seed(Array.from({ length: 100 }, (_, i) => ({ name: i === 0 ? wide : 'Twin' })));
      await boot(page, build.url(), data, cleared, 'index');
      await fits(byTestId(page, 'main-menu'), view.touch);
      expect(await entry(page).isVisible(), 'Sandbox button not found').toBe(true);
      await reachable(entry(page));
      await list(page);
      await expect(rows(page)).toHaveCount(100);
      const longRow = rows(page).filter({ hasText: wide });
      await expect(longRow).toHaveCount(1);
      expect(await longRow.evaluate((el, name) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const start = n.textContent!.indexOf(name);
          if (start < 0) continue;
          const range = document.createRange();
          range.setStart(n, start);
          range.setEnd(n, start + name.length);
          const lines = [...range.getClientRects()];
          return lines.length > 1 && lines.every(r => r.width <= el.clientWidth + 1);
        }
        return false;
      }, wide), 'the unbroken name wraps in its row').toBe(true);
      await fits(dialog(page), view.touch);
      const last = rows(page).last();
      const rename = action(last, /^rename/i);
      await reachable(rename);
      await hit(rename);
      await nameBox(page).fill(wide);
      await fits(dialog(page), view.touch);
      await reachable(submit(page));
      await hit(back(page));
      const del = action(last, /^delete/i);
      await reachable(del);
      await hit(del);
      await fits(dialog(page), view.touch);
      await reachable(confirmDelete(page));
      await hit(confirmDelete(page));
      await expect(dialog(page)).toContainText('Save removed. Could not update the list. Could not save the list. Storage is blocked or full.');
      await fits(dialog(page), view.touch);
      await reachable(back(page));
    });

    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-S1-22: ${view.name} start form, grape action, stable two rows, one Test row and results`, async ({ page }) => {
      await boot(page, build.url(), seed(), cleared);
      await list(page);
      await hit(remix(page));
      await fits(dialog(page), view.touch);
      await hit(source(page));
      await hit(dialog(page).getByRole('radio', { name: /^Best/i }));
      await nameBox(page).fill(ordinary);
      await fits(dialog(page), view.touch);
      await reachable(submit(page));
      await page.mouse.move(0, 0);
      await expect(submit(page)).toHaveCSS('background-color', grape);
      await hit(submit(page));
      await inBuild(page, 's1');
      const title = byTestId(page, 'level-title');
      await expect(title).toHaveText(ordinary);
      expect(await title.evaluate(e => {
        const range = document.createRange();
        range.selectNodeContents(e.querySelector('.name') ?? e);
        return [...range.getClientRects()].filter(r => r.width > 1).length;
      })).toBe(2);
      expect(await cutOff(page)).toEqual([]);
      const boxes = await controlBoxes(page);
      const hud = await hudBox(page);
      expect(new Set(Object.values(boxes).map(b => Math.round(b.y + b.height / 2))).size).toBe(2);
      expect(Math.abs((await barBox(page)).height - (view.tall ? 104 : 84))).toBeLessThanOrEqual(0.5);
      // M23 revision (AC-M23-77, 79; the user agreed 2026-12-25): the cost is in the first row, after View.
      expect(boxes['analysis-toggle'].x - right(hud)).toBeGreaterThanOrEqual(20);
      expect(bottom(hud)).toBeLessThanOrEqual(boxes.undo.y + 1);
      for (const b of Object.values(boxes)) expect(meet(hud, b)).toBe(false);
      await press(page, view, 'test-start');
      expect(Math.abs((await barBox(page)).height - (view.tall ? 56 : 46))).toBeLessThanOrEqual(0.5);
      expect(await barFaults(page)).toEqual([]);
      const panel = byTestId(page, 'result-panel');
      await fastForwardUntil(page, () => panel.isVisible(), 30_000);
      await fits(panel, view.touch);
      const r = (await panel.boundingBox())!;
      expect(r.width).toBeLessThanOrEqual(680.5);
      expect(r.height + 12).toBeLessThanOrEqual(view.tall ? 180 : 200);
      expect(await panel.evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(1);
      await expect(byTestId(page, 'result-level')).toHaveText(ordinary);
      await press(page, view, 'result-back');
      expectSame(await controlBoxes(page), boxes, 'back in Build');
    });

    test(`AC-S1-22: ${view.name} an unbroken wide title has an ellipsis and tooltip and the cost fits alone`, async ({ page }) => {
      await boot(page, build.url(), seed([{ name: wide, design: reference(FIRST) }]));
      await openHook(page, 's1');
      await inBuild(page, 's1');
      const title = byTestId(page, 'level-title');
      expect(await title.evaluate(e => e.getAttribute('title') ?? e.querySelector('[title]')?.getAttribute('title'))).toBe(wide);
      expect(await title.evaluate(e => e.textContent?.trimEnd().endsWith('…') ||
        [e, ...e.querySelectorAll('*')].some(n => getComputedStyle(n).textOverflow === 'ellipsis' || getComputedStyle(n).webkitLineClamp !== 'none'))).toBe(true);
      expect((await title.boundingBox())!.height).toBeLessThanOrEqual(36);
      expect(await byTestId(page, 'hud-budget').isVisible(), 'Named save still shows budget').toBe(false);
    });
  });
}

async function tabCycle(page: Page) {
  const panel = dialog(page);
  const expected = await panel.locator('button:enabled, input:enabled:not([type=radio]), input[type=radio]:checked').filter({ visible: true }).count();
  expect(expected).toBeGreaterThan(1);
  const visited: number[] = [];
  for (let i = 0; i <= expected; i++) {
    await page.keyboard.press('Tab');
    const focused = panel.locator(':focus');
    await expect(focused).toHaveAccessibleName(/\S/);
    const { index, marked } = await focused.evaluate(e => {
      const s = getComputedStyle(e);
      return {
        index: [...document.querySelectorAll('*')].indexOf(e),
        marked: e.matches(':focus-visible') && (parseFloat(s.outlineWidth) > 0 || s.boxShadow !== 'none'),
      };
    });
    expect(marked, 'visible keyboard focus').toBe(true);
    visited.push(index);
  }
  expect(visited.pop()).toBe(visited[0]);
  expect(new Set(visited).size).toBe(expected);
  expect(visited.filter((v, i) => v > visited[(i + 1) % expected])).toHaveLength(1);
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-22: Tab follows actions within each dialogue and the opening cannot fire underneath', async ({ page }) => {
  await boot(page, build.url(), seed(twins), cleared);
  await list(page);
  await tabCycle(page);
  await remix(page).click();
  await tabCycle(page);
  await source(page).click();
  await tabCycle(page);
  await back(page).click();
  await back(page).click();
  await action(rows(page).first(), /^delete/i).click();
  await tabCycle(page);
  for (const id of ['menu-play', 'sandbox-site-sandbox']) { // Revised 2026-12-29 (M27 slice B)
    const underlying = byTestId(page, id);
    if (!await underlying.count()) continue;
    await underlying.evaluate(e => (e as HTMLElement).focus());
    await expect(underlying).not.toBeFocused();
    if (await underlying.boundingBox()) expect(await underlying.evaluate(e => {
      const r = e.getBoundingClientRect();
      return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    })).toBe(false);
  }
  expect(await screen(page)).toBe('sandbox');
});
