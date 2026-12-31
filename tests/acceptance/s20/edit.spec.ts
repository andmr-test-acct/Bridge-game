// S20: Help in Destroy it's Edit (AC-S20-11). Contract: support.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { contextOf, IPAD_VIEW, LAPTOP, press, type View } from '../m20/support/toolbar';
import { card, choices, choose, d, forces, open, scene, state } from '../s04/room';
import { seed } from '../s01/ui';
import { COPY_ROW, EDIT_FORCES, faults, openHelp, tabItems, TABS, VEHICLE_ROW } from './support';

const build = useTestBuild();

async function toEdit(page: Page, view: View) {
  await press(page, view, 'destroy-edit');
  await expect(byTestId(page, 'help-button')).toBeVisible();
}

for (const view of [LAPTOP, IPAD_VIEW])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });
    const key = (name: string, k: string) => (view.touch ? name : `${name} (${k})`);

    test(`AC-S20-11: ${view.name}: Edit of the starter bridge: the building Help, without what isn’t true there`, async ({ page }) => {
      await scene(page, build.url());
      await toEdit(page, view);
      await openHelp(page, view);
      const forcesTab = await tabItems(page, view, 'forces');
      expect(forcesTab.length).toBe(EDIT_FORCES.length);
      EDIT_FORCES.forEach((title, i) => expect(forcesTab[i].startsWith(title), `${forcesTab[i]} is ${title}`).toBe(true));
      const rows = await tabItems(page, view, 'buttons');
      for (const row of [`${key('Shake it!', 'T')}: Goes back and starts the disaster`, `${key('Force Analysis', 'F')}: Shows which pieces work hardest`, 'Menu: Goes back to the menu', VEHICLE_ROW, COPY_ROW]) expect(rows).toContain(row);
      expect(rows.filter((r) => /^(Hint|Test|Levels|Normal or Slow-mo)( \(.*\))?:/.test(r))).toEqual([]);
      expect(rows.filter((r) => r.startsWith('Other keys'))).toEqual(view.touch ? [] : ['Other keys: Delete removes the piece you selected']);
      for (const tab of TABS) {
        await tabItems(page, view, tab);
        expect.soft(await faults(page), tab).toEqual([]);
      }
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-S20-11: a saved bridge is kept, and the Test row has the chosen disaster’s button', async ({ page }) => {
    await open(page, build.url(), seed([choices.arch]));
    await choose(page, choices.arch.name);
    await press(page, LAPTOP, 'destroy-disaster');
    await press(page, LAPTOP, 'destroy-pick-monster');
    await toEdit(page, LAPTOP);
    const label = (await byTestId(page, 'test-start').innerText()).trim();
    expect(label, 'fixture check: the monster’s button').toBe('Call it!');
    await openHelp(page, LAPTOP);
    const rows = await tabItems(page, LAPTOP, 'buttons');
    expect(rows).toContain('Menu: Goes back to the menu. Your bridge is kept');
    expect(rows).toContain('Call it! (T): Goes back and starts the disaster');
    expect(rows.filter((r) => r.startsWith('Save a copy'))).toEqual([]);
  });

  test('AC-S20-11: no “What does this mean?” links in Edit', async ({ page }) => {
    await scene(page, build.url());
    await toEdit(page, LAPTOP);
    await press(page, LAPTOP, 'analysis-toggle');
    await expect(byTestId(page, 'forces-panel'), 'fixture check').toBeVisible();
    await expect(byTestId(page, 'forces-help')).toBeHidden();
    await expect(byTestId(page, 'forces-source-help')).toBeHidden();
  });

  test('AC-S20-11: opening and closing Help keeps the end card and the Disaster moment', async ({ page }) => {
    await scene(page, build.url(), 'damaged');
    await card(page);
    await page.clock.runFor(550);
    await d(page, 'why').click();
    await d(page, 'see-it').click(); // Edit, with Force Analysis on the Disaster moment
    expect((await forces(page))!.source, 'fixture check').toBe('disaster');
    await openHelp(page, LAPTOP);
    await press(page, LAPTOP, 'help-close');
    expect((await forces(page))!.source, 'still the disaster’s moment').toBe('disaster');
    await press(page, LAPTOP, 'forces-close');
    await press(page, LAPTOP, 'analysis-toggle');
    expect((await forces(page))!.source, 'and again after reopening').toBe('disaster');
    await press(page, LAPTOP, 'forces-close');
    await press(page, LAPTOP, 'destroy-done-edit');
    await expect(d(page, 'card'), 'the end card is still there').toBeVisible();
    expect((await state(page))!.ending).toBeTruthy();
  });
});
