// M32: the suggestion comes with you, on the page (AC-M32-11): after Open Force Analysis from Where, and after See which in Force Analysis.
import { expect, test, type Page } from '@playwright/test';
import { openFix } from '../../support/explain';
import { byTestId, useTestBuild } from '../../support/game';
import { contextOf, IPAD_VIEW, LAPTOP, press, type View } from '../m20/support/toolbar';
import { wrong } from './support/bridges';
import { toResultOn } from './support/page';

const build = useTestBuild();
const ID = 'wider-gap';
const note = (page: Page) => byTestId(page, 'fix-note');
const hints = (page: Page) => page.evaluate(() => (window.__bridgeTest as unknown as { getHints(): { revealed: number } }).getHints().revealed);
const words = async (page: Page, id: string) => (await byTestId(page, id).innerText()).replace(/\s+/g, ' ').trim();

/** A first fall, and what Try this says about it. Leaves the strip open on Try this. */
async function fall(page: Page, view: View): Promise<string> {
  await toResultOn(page, build.url(), view, ID, wrong(ID));
  await openFix(page);
  const said = `${await words(page, 'fix-title')} ${await words(page, 'fix-text')}`;
  expect(said.length, 'fixture check: Try this says something').toBeGreaterThan(20);
  return said;
}

/** Force Analysis is open with no card; close it, and the card has Try this's words. Then "Got it". */
async function closeAndRead(page: Page, view: View, said: string, before: number): Promise<void> {
  await expect(byTestId(page, 'forces-panel'), 'fixture check').toBeVisible();
  await expect(note(page), 'not over Force Analysis').toBeHidden();
  await press(page, view, 'forces-close');
  await expect(note(page)).toBeVisible();
  expect(await words(page, 'fix-note')).toBe(`${said} Got it`);
  expect(await hints(page), 'no hint used').toBe(before);
  await press(page, view, 'fix-note-ok');
  await expect(note(page)).toBeHidden();
}

for (const view of [LAPTOP, IPAD_VIEW])
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M32-11: ${view.name}: after Open Force Analysis from Where, on a first fall, closing it shows Try this as a card, until "Got it"`, async ({ page }) => {
      const said = await fall(page, view);
      const before = await hints(page);
      await press(page, view, 'fix-where');
      await press(page, view, 'fix-more');
      await closeAndRead(page, view, said, before);
    });

    test(`AC-M32-11: ${view.name}: after See which in Force Analysis, closing it shows the same card`, async ({ page }) => {
      const said = await fall(page, view);
      const before = await hints(page);
      await press(page, view, 'fix-close');
      await press(page, view, 'result-see-forces');
      await closeAndRead(page, view, said, before);
    });
  });
