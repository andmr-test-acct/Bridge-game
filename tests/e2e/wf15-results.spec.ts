// WF-15 Test and read the result (M20b): test in slow motion, pause, play, go back to normal speed, pass, read your best, go on by
// Next level, and come back for a cheaper pass. Then match the engineer's cost, and find the badge on the level's card (M17a).
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../support/clock';
import { byTestId, loadFixture, useTestBuild } from '../support/game';
import { startLevelById } from '../support/level-by-id';
import { openApp, useDesign } from '../support/loop';

const build = useTestBuild();
const reference = () => structuredClone((loadFixture('../../src/levels/l01.json') as { reference: { members: { material: string }[] } }).reference);
/** A bridge at the engineer's cost, kept by M17a's tests. */
const engineers = () => loadFixture('m17/bridges/first-crossing.json');
const sim = (page: Page) => page.evaluate(() => window.__bridgeTest!.getSim());

async function toResult(page: Page) {
  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible(), 60_000);
  await expect(panel).toBeVisible();
}

test('WF-15: test in slow motion, read your best, go on, and come back for less', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  const dearer = reference();
  dearer.members.find((m) => m.material === 'wood')!.material = 'steel';
  await useDesign(page, dearer);

  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'test-start')).toBeHidden();
  await byTestId(page, 'sim-slowmo').click();
  await byTestId(page, 'sim-pause').click();
  expect(await sim(page)).toMatchObject({ paused: true, speed: 0.25 });
  await byTestId(page, 'sim-play').click();
  await byTestId(page, 'sim-slowmo').click();
  expect(await sim(page)).toMatchObject({ paused: false, speed: 1 });
  await toResult(page);
  await expect(byTestId(page, 'result-best')).toHaveText('Your best so far');

  await byTestId(page, 'result-next').click();
  await expect(byTestId(page, 'level-title')).toContainText('Level 2');
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, 'first-crossing');
  await useDesign(page, reference());
  await byTestId(page, 'test-start').click();
  await toResult(page);
  await expect(byTestId(page, 'result-best')).toHaveText(/^New best! It was \$[\d,]+$/);
  await expect(byTestId(page, 'result-engineer')).toHaveText("$155 more than our engineer's bridge. Match it to earn the engineer's badge.");

  await byTestId(page, 'result-back').click();
  await useDesign(page, engineers());
  await byTestId(page, 'test-start').click();
  await toResult(page);
  await expect(byTestId(page, 'result-engineer')).toHaveText("Engineer's badge earned!");
  await expect(byTestId(page, 'result-badge')).toBeVisible();
  await fastForwardUntil(page, () => byTestId(page, 'badge-card').isVisible(), 3_000, 100);
  await byTestId(page, 'badge-ok').click(); // its card (AC-M23-24)
  await expect(byTestId(page, 'badge-card')).toBeHidden();
  await byTestId(page, 'result-levels').click();
  await expect(page.locator('[data-level-id="first-crossing"] [data-testid="level-badge"]')).toBeVisible();
});
