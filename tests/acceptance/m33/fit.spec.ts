// M33 [Browser]: All the forces still fits with the new words (AC-M33-07). Contract: support/words.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { revealTo, showGuide } from '../../support/help';
import { startLevelById } from '../../support/level-by-id';
import { openApp } from '../../support/loop';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, meet, press } from '../m20/support/toolbar';
import { openForces, strip } from '../m23/support/forces-page';
import { BRIDGES } from './support/bridges';
import { BALANCED, CASES } from './support/words';

const build = useTestBuild();
const CONTROLS = ['forces-hard', 'forces-pull', 'forces-all', 'forces-close', 'load-case', 'vehicle-position', 'analysis-mode-scaled', 'analysis-mode-capacity'];
const WORDS = ['analysis-legend', 'analysis-mode-note', 'analysis-scale', 'analysis-explainer', 'fbd-sum-x', 'fbd-sum-y'];

async function selectBusiest(page: Page, touch: boolean) {
  const at = await page.evaluate(() => {
    const hook = window.__bridgeTest!;
    const d = hook.getDesign();
    const n = (id: string) => d.members.filter((m) => m.a === id || m.b === id).length;
    return hook.worldToScreen([...d.joints].sort((p, q) => n(q.id) - n(p.id))[0]);
  });
  if (touch) await page.touchscreen.tap(at.x, at.y);
  else await page.mouse.click(at.x, at.y);
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M33-07: ${view.name}: at most 200 px high, scrolls inside, every control inside its width, and the joint’s line can be reached`, async ({ page }) => {
      const b = BRIDGES['a truck, a support hardest'];
      await openForces(page, build.url(), view, b.level, b.design(), 'all');
      await expect(byTestId(page, 'load-case').locator('option'), 'the new words are the ones measured').toHaveText(CASES);
      await page.selectOption('[data-testid="load-case"]', 'vehicle'); // the slider too
      await page.selectOption('[data-testid="load-case"]', 'envelope');
      if (!view.touch) await press(page, view, 'tool-select');
      await selectBusiest(page, view.touch);
      await expect(byTestId(page, 'fbd-panel')).toBeVisible();
      for (const loadCase of ['envelope', 'vehicle']) {
        await page.selectOption('[data-testid="load-case"]', loadCase);
        const panel = (await byTestId(page, 'forces-panel').boundingBox())!;
        expect(panel.height).toBeLessThanOrEqual(200.5);
        const ids = [...CONTROLS.filter((id) => id !== 'vehicle-position' || loadCase === 'vehicle'), ...WORDS];
        for (const id of ids) {
          const e = byTestId(page, id);
          await e.scrollIntoViewIfNeeded();
          const r = (await e.boundingBox())!;
          expect([r.x >= panel.x - 1, r.x + r.width <= panel.x + panel.width + 1, r.y >= panel.y - 1], `${loadCase}: ${id}`).toEqual([true, true, true]);
          expect(r.y + Math.min(r.height, 20), `${loadCase}: ${id}: its first line shows`).toBeLessThanOrEqual(panel.y + panel.height + 1);
          if (view.touch && CONTROLS.includes(id)) expect(r.height, `${id} by touch`).toBeGreaterThanOrEqual(43.5);
        }
        const line = byTestId(page, 'fbd-panel').getByText(BALANCED, { exact: true });
        await line.scrollIntoViewIfNeeded();
        const l = (await line.boundingBox())!;
        expect([l.x >= panel.x - 1, l.x + l.width <= panel.x + panel.width + 1, l.y + l.height <= panel.y + panel.height + 1], 'the line').toEqual([true, true, true]);
      }
      const wide = await strip(page).evaluate((s) => [s, ...s.querySelectorAll('*')].filter((e) => e.scrollWidth > e.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX)).length);
      expect(wide, 'nothing scrolls sideways').toBe(0);
    });

    test(`AC-M33-07: ${view.name}: in the compare view the bar covers neither bridge`, async ({ page }) => {
      const how = view.touch ? 'tap' : 'click';
      await openApp(page, build.url());
      await startLevelById(page, 'first-crossing');
      await revealTo(page, 4, how);
      await showGuide(page, 'full', how);
      if (!(await byTestId(page, 'why-compare').isVisible())) await press(page, view, 'why-toggle');
      await press(page, view, 'why-compare');
      await expect(byTestId(page, 'compare-view')).toBeVisible();
      await expect(byTestId(page, 'load-case').locator('option'), 'the new words are the ones measured').toHaveText(CASES);
      for (const loadCase of ['envelope', 'vehicle', 'self-weight']) {
        await page.selectOption('[data-testid="load-case"]', loadCase);
        const bar = (await byTestId(page, 'analysis-bar').boundingBox())!;
        expect(bar.x + bar.width, loadCase).toBeLessThanOrEqual(view.size.width + 0.5);
        const canvases = await page.locator('.compare-canvas').all();
        expect(canvases, 'fixture check: both bridges').toHaveLength(2);
        for (const c of canvases) expect(meet(bar, (await c.boundingBox())!), loadCase).toBe(false);
      }
    });
  });
