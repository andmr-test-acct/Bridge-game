// S14: spending is unlimited on every site, and says so (AC-S14-05). Contract: ./pages.ts. The campaign's own words for a change
// of material are AC-M23-89's job (m23/toolbar-everyone.spec.ts).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, cost, toScreen, useTestBuild } from '../../support/game';
import { money } from '../../support/help';
import { boot, cleared, inBuild, list, openHook, seed } from '../s01/ui';
import { buildOn, toSandbox } from './pages';
import { holdingJson } from './bridges';
import { SITE_ROWS } from './table';

const build = useTestBuild();
test.use({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });

async function costAlone(page: Page, where: string) {
  const amount = money(await cost(page));
  await expect(byTestId(page, 'hud-cost')).toHaveText(amount);
  for (const id of ['hud-budget', 'hud-bar', 'hud-left', 'hud-over-budget']) await expect(byTestId(page, id), `${where}: ${id}`).toBeHidden();
  expect((await page.locator('.hud').innerText()).match(/\$[\d,]+/g), `${where}: the cost alone`).toEqual([amount]);
  expect(await page.locator('.top-bar').ariaSnapshot(), `${where}: read out`).not.toMatch(/budget|\bleft\b|over by/i);
}

test('AC-S14-05: every site shows the cost alone, with a dear bridge too, and a piece’s label shows its price with no "Leaves"', async ({ page }) => {
  await boot(page, build.url(), seed(), cleared);
  await list(page);
  for (const row of SITE_ROWS) {
    await test.step(row.name, async () => {
      await buildOn(page, row);
      await costAlone(page, row.name);
      await clickAt(page, { x: 0, y: 0 });
      const to = await toScreen(page, { x: 1, y: 1 });
      await page.mouse.move(to.x, to.y);
      const label = byTestId(page, 'placement-tooltip');
      await expect(label).toContainText(/\$\d/);
      await expect(label).not.toContainText(/leaves/i);
      await page.keyboard.press('Escape');
      await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), holdingJson(row));
      if (row.id === 'sandbox:wide') expect(await cost(page), 'fixture check: over the hidden $10,000').toBeGreaterThan(10_000);
      await costAlone(page, `${row.name}, built`);
      await toSandbox(page);
    });
  }
});

/** From now on, note what's put into any live region of the page: what a screen reader would say by itself. */
async function listen(page: Page): Promise<() => Promise<string[]>> {
  await page.evaluate(() => {
    const heard: string[] = [];
    (window as unknown as { __heard: string[] }).__heard = heard;
    const region = (n: Node | null) => {
      const e = (n instanceof Element ? n : n?.parentElement)?.closest('[aria-live], [role="status"], [role="alert"], [role="log"]');
      return e && e.getAttribute('aria-live') !== 'off' && !e.closest('[hidden]') ? e : null;
    };
    new MutationObserver((records) => {
      const said = new Set<Element>();
      for (const m of records) {
        const e = region(m.target);
        if (e && (m.type === 'characterData' || m.addedNodes.length)) said.add(e);
      }
      for (const e of said) heard.push(e.textContent!.replace(/\s+/g, ' ').trim());
    }).observe(document.body, { childList: true, characterData: true, subtree: true });
  });
  return () => page.evaluate(() => (window as unknown as { __heard: string[] }).__heard.splice(0));
}

async function changeToSteel(page: Page, where: string) {
  await byTestId(page, 'lay-road').click();
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 1, y: 0 });
  expect((await page.evaluate(() => window.__bridgeTest!.getEditor())).selection?.kind, 'fixture check').toBe('member');
  await page.clock.runFor(300);
  const heard = await listen(page);
  await byTestId(page, 'material-steel').click();
  await page.clock.runFor(1000);
  const words = `Changed to steel. Cost ${money(await cost(page))}.`;
  const all = await heard();
  expect(all.filter((t) => t.includes(words)), `${where}: heard ${JSON.stringify(all)}`).toHaveLength(1);
  expect(all.join(' '), where).not.toMatch(/\bleft\b|over by|budget/i);
}

test('AC-S14-05: changing a piece’s material in free build is heard as "Changed to steel. Cost $…."', async ({ page }) => {
  await boot(page, build.url(), seed(), cleared);
  await list(page);
  await buildOn(page, SITE_ROWS[0]);
  await changeToSteel(page, 'Sandbox');
  await toSandbox(page);
  await buildOn(page, SITE_ROWS[4]);
  await changeToSteel(page, 'Wide river');
});

test('AC-S14-05: and the same in a saved bridge', async ({ page }) => {
  await boot(page, build.url(), seed([{ name: 'Mine' }]), cleared);
  await openHook(page, 's1');
  await inBuild(page, 's1');
  await changeToSteel(page, 'a saved bridge');
});
