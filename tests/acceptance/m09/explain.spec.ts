// M9 acceptance: Help me fix it, which took the place of Explain and its side panel (AC-M9-13).
// Rewritten 2026-12-25 (M23, Help me fix it; the user agreed). AC-M9-13 is replaced by AC-M23-40, 41 and 48, and what they say is tested in
// tests/acceptance/m23/: where the button is and isn't, the strip, Close and Esc (fix-strip.spec.ts), and what comes to Build (fix-build and
// fix-scene.spec.ts). Still AC-M9-13's own, and here: it closes on every way out of the result, and it changes nothing else.
// Hook: getFix() (tests/support/hook-m09.ts); getReplay() (M7).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { fixInfo } from '../../support/hook-m09';
import { replay } from '../../support/hook-m07';
import { openApp, result, runTest, screen, startLevel, useDesign } from '../../support/loop';
import { openReplay, pauseReplay, seek } from '../../support/replay';
import { failFixture, openFix, panel, storage } from '../../support/explain';

const build = useTestBuild();
const EMPTY = { schemaVersion: 1, joints: [], members: [] };

async function expectClosed(page: Page, where: string) {
  await expect(panel(page), where).toBeHidden();
  expect(await fixInfo(page), where).toBeNull();
}

test('AC-M9-13: it closes on every way out of the result: Back to build, Level select, the browser’s Back and a reload; a new test starts without it', async ({ page }) => {
  test.setTimeout(120_000);
  const fail = async () => {
    await useDesign(page, EMPTY);
    expect((await runTest(page)).passed).toBe(false);
    await expectClosed(page, 'a new result');
    return openFix(page);
  };
  await openApp(page, build.url());
  await startLevel(page, 1);
  expect(await fail()).toMatchObject({ rule: 'vehicle-left-road', variant: 'gap' });
  await byTestId(page, 'fix-back').click();
  await expectClosed(page, 'Back to build');

  await fail();
  await byTestId(page, 'fix-close').click();
  await byTestId(page, 'result-levels').click();
  await expectClosed(page, 'Level select');

  await startLevel(page, 1);
  await fail();
  await page.goBack();
  expect(await screen(page), 'Back from the result leaves the level (M6)').not.toBe('build');
  await expectClosed(page, 'Back out of the result');

  await startLevel(page, 1);
  await fail();
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await expectClosed(page, 'a reload');
});

test('AC-M9-13: opening and closing it changes nothing else: the result, the design, localStorage, and a replay opened afterwards', async ({ page }) => {
  await failFixture(page, build.url(), 'long-wood-strut');
  const before = { result: await result(page), design: await design(page), storage: await storage(page) };
  const opened = await openReplay(page);
  await pauseReplay(page);
  await seek(page, Math.floor(opened.frameCount / 2));
  await openFix(page, 'replay');
  for (const step of ['where', 'why', 'rewatch', 'try']) await byTestId(page, `fix-${step}`).click();
  await byTestId(page, 'fix-close').click();
  expect(await result(page)).toEqual(before.result);
  expect(await design(page)).toEqual(before.design);
  expect(await storage(page)).toEqual(before.storage);
  await openReplay(page);
  expect(await replay(page), 'the replay opens as it did').toEqual(opened);
});
