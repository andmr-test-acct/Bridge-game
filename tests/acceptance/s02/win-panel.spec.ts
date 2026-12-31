// AC-S2-09: from a result in the sandbox, the panel's third button goes back to the Sandbox screen, not the campaign's levels.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { openFreeBuild } from '../../support/free-build';
import { runTest, screen, startLevel } from '../../support/loop';
import { FIRST, reference, STONE } from '../m22/support/saves';
import { back, boot, cleared, free, inBuild, openHook, sandbox, seed } from '../s01/ui';

const build = useTestBuild();
test.describe.configure({ timeout: 20_000 });

// From a remix, focus returns to that remix's Open button (as Back from its Build does); from Free build, to Free build.
async function toSandbox(page: Page, saveId?: string) {
  const button = byTestId(page, 'result-levels');
  await expect(button).toHaveText('Create'); // M34 revision
  await expect(button).toHaveAccessibleName('Create'); // M34 revision
  await button.click();
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  await expect.poll(() => screen(page)).toBe('sandbox');
  await expect(sandbox(page)).toBeVisible();
  if (!saveId) await expect(free(page)).toBeFocused();
  else await expect.poll(() => page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return [el?.closest<HTMLElement>('[data-save-id]')?.dataset.saveId, el?.textContent?.trim()];
  })).toEqual([saveId, 'Open']);
  await expect(byTestId(page, 'level-select')).toBeHidden();
}

for (const [id, passes] of [[FIRST, true], [STONE, false]] as const) {
  test(`AC-S2-09: a remix that ${passes ? 'passes' : "doesn't pass"} offers Sandbox, which opens the Sandbox screen`, async ({ page }) => {
    await boot(page, build.url(), seed([{ levelId: id, design: passes ? reference(id) : undefined }]), cleared);
    await openHook(page, 's1');
    await inBuild(page, 's1');
    expect((await runTest(page)).passed).toBe(passes);
    await toSandbox(page, 's1');
  });
}

test('AC-S2-09: Free build offers Sandbox too, and a campaign level still offers Level select', async ({ page }) => {
  await boot(page, build.url(), seed(), cleared);
  await openFreeBuild(page);
  await runTest(page);
  await toSandbox(page);
  await back(page).click();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await startLevel(page, 1);
  await runTest(page);
  await expect(byTestId(page, 'result-levels')).toHaveText('Level select');
  await byTestId(page, 'result-levels').click();
  await expect.poll(() => screen(page)).toBe('levels');
});
