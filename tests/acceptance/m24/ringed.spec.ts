// M24, B-018 (AC-M24-01, 02), on screen: Cable stays with the bridge whose cables never settle (AC-M18-45's fixture).
import { expect, test } from '@playwright/test';
import { analysis, byTestId, loadFixture, useTestBuild } from '../../support/game';
import { hints } from '../../support/hook-m08';
import { revealTo } from '../../support/help';
import { useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';

const build = useTestBuild();
const SLACK = "Some cables go slack, so it can't hold its shape. A cable can only pull: add pieces that can push.";
const fixture = () => loadFixture('designs/cable-loop-cycle.json');

test('AC-M24-01: Force Analysis names no ringed joint when none is ringed', async ({ page }) => {
  await openAt(page, build.url(), { width: 1280, height: 720 }, 'cable-stays');
  await useDesign(page, fixture());
  await byTestId(page, 'analysis-toggle').click();
  await expect.poll(async () => (await analysis(page)).stable).toBe(false);
  expect((await analysis(page)).freeJoints, 'fixture check: no joint is named').toEqual([]);
  await expect(byTestId(page, 'forces-title')).toHaveText('This bridge can move, so nothing can be measured yet');
  await expect(byTestId(page, 'analysis-bar')).toContainText(SLACK);
  await expect(byTestId(page, 'analysis-bar')).not.toContainText('ringed');
});

test('AC-M24-02: the compare view says the same', async ({ page }) => {
  await openAt(page, build.url(), { width: 1280, height: 720 }, 'cable-stays');
  await revealTo(page, 4);
  expect((await hints(page)).guide, 'fixture check: the full guide').toBe('full');
  await useDesign(page, fixture());
  await byTestId(page, 'why-toggle').click();
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
  const message = `This bridge isn't stable, so no vehicle or forces are shown. ${SLACK}`;
  await expect(byTestId(page, 'analysis-message')).toHaveText(message);
  expect((await analysis(page)).message).toBe(message);
});
