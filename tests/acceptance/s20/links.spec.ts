// S20: "What does this mean?" and Why's count sentence in Create and Discover (AC-S20-07 and 14). M32 has them in the levels.
import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import { openFix } from '../../support/explain';
import { byTestId, useTestBuild } from '../../support/game';
import { runTest, useDesign } from '../../support/loop';
import { contextOf, LAPTOP, press } from '../m20/support/toolbar';
import { toCreate, toDiscover } from './support';

const build = useTestBuild();
test.use(contextOf(LAPTOP));
const COUNT = /Estimate: \d+ of your \d+ pieces (goes over its|go over their) limit during the crossing\./;
const river = () => JSON.parse(fs.readFileSync('src/levels/l03.json', 'utf8')).reference;

/** Press the link; Help is on Reading the forces with this entry outlined; then Close puts it away. */
async function follows(page: Page, link: string, entry: string) {
  await expect(byTestId(page, link), link).toHaveAccessibleName('What does this mean?');
  await press(page, LAPTOP, link);
  await expect(byTestId(page, 'help-forces')).toHaveAttribute('aria-pressed', 'true');
  const marked = byTestId(page, 'help').locator('[data-testid="help-item"][data-marked="true"]');
  await expect(marked).toHaveCount(1);
  await expect(marked.locator('b').first()).toHaveText(entry);
  await press(page, LAPTOP, 'help-close');
  await expect(byTestId(page, 'help')).toBeHidden();
}

test('AC-S20-07: in Create, from Force Analysis and from Why on a bridge that folds', async ({ page }) => {
  await toCreate(page, build.url(), LAPTOP);
  await press(page, LAPTOP, 'lay-road');
  await press(page, LAPTOP, 'analysis-toggle');
  await follows(page, 'forces-help', 'This bridge can move');
  await press(page, LAPTOP, 'forces-close');
  await runTest(page);
  await openFix(page);
  await press(page, LAPTOP, 'fix-why');
  await follows(page, 'fix-help', 'This bridge can move');
  await expect(byTestId(page, 'fix-panel'), 'back where you were').toBeVisible();
});

test('AC-S20-07: on a famous bridge, How hard?, Stretched or squeezed? and the label', async ({ page }) => {
  await toDiscover(page, build.url(), LAPTOP);
  await press(page, LAPTOP, 'analysis-toggle');
  await press(page, LAPTOP, 'forces-hard');
  await follows(page, 'forces-help', 'How hard?');
  await follows(page, 'forces-source-help', 'Estimate or test?');
  await press(page, LAPTOP, 'forces-pull');
  await follows(page, 'forces-help', 'Stretched or squeezed?');
});

test('AC-S20-14: in Create, Why counts the pieces over their limit', async ({ page }) => {
  await toCreate(page, build.url(), LAPTOP, 'river');
  await byTestId(page, 'vehicle-picker').selectOption('train');
  await useDesign(page, river());
  expect((await runTest(page)).passed, 'fixture check: it breaks').toBe(false);
  await openFix(page);
  await press(page, LAPTOP, 'fix-why');
  await expect(byTestId(page, 'fix-text')).toContainText(COUNT);
});
