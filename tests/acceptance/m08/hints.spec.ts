// M8 acceptance: revealing hints in order (AC-M8-01) and keeping them (AC-M8-02).
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions): the Build toolbar gains "hint-button"
// after Force Analysis. Its label is "Hint (N left)", then "No more hints" (disabled) once every hint is revealed.
// "hint-panel" (under "level-note") is hidden until the first hint is revealed; it holds one "hint-item" per
// revealed hint (data-index 1, 2, 3), reading "Hint N: <text>" exactly as in the level JSON, and "hint-toggle":
// "Hide hints" while expanded; collapsed, the panel is a single row reading "Show hints (N)" and the toggle expands it.
// Hook: getHints() → { total, revealed (texts in order), panelOpen (shown and expanded) } (tests/support/hook-m08.ts).
// Hint counts are saved per level in progress (bundled levels only); a custom level's hints last until another
// level is loaded and are never saved.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { hints } from '../../support/hook-m08';
import { helpLevel, revealHints, starterHints, storage } from '../../support/help';
import { openApp, passWithReference, startLevel } from '../../support/loop';

const build = useTestBuild();
const items = (page: Page) => byTestId(page, 'hint-panel').locator('[data-testid="hint-item"]');

/** Every revealed hint is listed, in order, as "Hint N: <text>". */
async function expectListed(page: Page, texts: string[]) {
  await expect(items(page)).toHaveCount(texts.length);
  for (let k = 0; k < texts.length; k++) {
    await expect(items(page).nth(k)).toBeVisible();
    await expect(items(page).nth(k)).toHaveAttribute('data-index', String(k + 1));
    await expect(items(page).nth(k)).toHaveText(`Hint ${k + 1}: ${texts[k]}`);
  }
}

// ---- AC-M8-01 ----

// Assumes decision 6: each press of Hint reveals the next hint straight away.
test('AC-M8-01: each press reveals exactly the next hint; the button counts down to "No more hints" and is then disabled', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const texts = starterHints(1);
  expect(texts, 'fixture check: First crossing has 3 hints (AC-M8-11)').toHaveLength(3);
  const button = byTestId(page, 'hint-button');
  await expect(button).toHaveText('Hint (3 left)');
  await expect(button).toBeEnabled();
  await expect(byTestId(page, 'hint-panel'), 'no panel before the first hint').toBeHidden();
  expect(await hints(page)).toEqual({ total: 3, revealed: [], panelOpen: false });

  const labels = ['Hint (2 left)', 'Hint (1 left)', 'No more hints'];
  for (let i = 1; i <= 3; i++) {
    await button.click();
    await expect(byTestId(page, 'hint-panel')).toBeVisible();
    await expectListed(page, texts.slice(0, i));
    await expect(button).toHaveText(labels[i - 1]);
    expect(await hints(page), `after press ${i}`).toEqual({ total: 3, revealed: texts.slice(0, i), panelOpen: true });
  }
  await expect(button).toBeDisabled();
  await button.click({ force: true });
  await expectListed(page, texts);
  expect((await hints(page)).revealed).toEqual(texts);
});

test('AC-M8-01: the hints are shown exactly as written in the level JSON (custom level)', async ({ page }) => {
  await openLevel(page, build.url(), helpLevel());
  const texts = helpLevel().hints;
  await revealHints(page, 3);
  await expectListed(page, texts);
  expect((await hints(page)).revealed).toEqual(texts);
});

test('AC-M8-01: Hide hints collapses the panel to "Show hints (N)" without un-revealing; Hint while collapsed reveals the next and expands it', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  const texts = starterHints(1);
  const panel = byTestId(page, 'hint-panel');
  const toggle = byTestId(page, 'hint-toggle');
  await revealHints(page, 1);
  await expect(toggle).toHaveText('Hide hints');

  await toggle.click();
  await expect(panel).toBeVisible();
  await expect(toggle).toHaveText('Show hints (1)');
  await expect(panel, 'a single row').toHaveText('Show hints (1)', { useInnerText: true });
  for (const item of await items(page).all()) await expect(item).toBeHidden();
  expect(await hints(page)).toEqual({ total: 3, revealed: texts.slice(0, 1), panelOpen: false });
  await expect(byTestId(page, 'hint-button'), 'collapsing un-reveals nothing').toHaveText('Hint (2 left)');

  await toggle.click();
  await expect(toggle).toHaveText('Hide hints');
  await expectListed(page, texts.slice(0, 1));
  expect((await hints(page)).panelOpen).toBe(true);

  await toggle.click();
  await expect(toggle).toHaveText('Show hints (1)');
  await byTestId(page, 'hint-button').click();
  await expect(toggle, 'Hint expands the panel').toHaveText('Hide hints');
  await expectListed(page, texts.slice(0, 2));
  expect(await hints(page)).toEqual({ total: 3, revealed: texts.slice(0, 2), panelOpen: true });

  await toggle.click();
  await expect(toggle).toHaveText('Show hints (2)');
});

// ---- AC-M8-02 ----

test('AC-M8-02: hints are counted per level and stay revealed after level select, another level, and a reload', async ({ page }) => {
  test.setTimeout(90_000); // a full run of level 1
  await openApp(page, build.url());
  await startLevel(page, 1);
  const one = starterHints(1);
  const two = starterHints(2);
  expect(two, 'fixture check: Soft ground has 3 hints').toHaveLength(3);
  await revealHints(page, 2);

  // Level select and back.
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  expect((await hints(page)).revealed).toEqual(one.slice(0, 2));
  await expect(byTestId(page, 'hint-button')).toHaveText('Hint (1 left)');

  // Another level: its own count.
  await passWithReference(page, 1);
  await byTestId(page, 'result-next').click();
  expect(await hints(page)).toMatchObject({ total: 3, revealed: [] });
  await expect(byTestId(page, 'hint-button')).toHaveText('Hint (3 left)');
  await revealHints(page, 1);
  expect((await hints(page)).revealed).toEqual(two.slice(0, 1));
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  expect((await hints(page)).revealed, 'level 1 kept its two').toEqual(one.slice(0, 2));

  // A reload.
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await startLevel(page, 1);
  expect((await hints(page)).revealed).toEqual(one.slice(0, 2));
  await expect(byTestId(page, 'hint-button')).toHaveText('Hint (1 left)');
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 2);
  expect((await hints(page)).revealed).toEqual(two.slice(0, 1));
  await expect(byTestId(page, 'hint-button')).toHaveText('Hint (2 left)');
});

test('AC-M8-02: without storage, hints still work for the rest of the session, with no error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      },
    });
  });
  await openApp(page, build.url());
  await startLevel(page, 1);
  const one = starterHints(1);
  await revealHints(page, 2);
  await expectListed(page, one.slice(0, 2));
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  expect((await hints(page)).revealed).toEqual(one.slice(0, 2));
  await revealHints(page, 1);
  expect((await hints(page)).revealed).toEqual(one);
  await expect(byTestId(page, 'hint-button')).toHaveText('No more hints');
  expect(errors).toEqual([]);
});

test('AC-M8-02: on a custom level, revealed hints last until another level is loaded, and are never saved', async ({ page }) => {
  await openLevel(page, build.url(), helpLevel());
  const texts = helpLevel().hints;
  const before = await storage(page);
  await revealHints(page, 2);
  expect(await hints(page)).toMatchObject({ total: 3, revealed: texts.slice(0, 2) });

  // A test and back to Build keep them.
  await byTestId(page, 'test-start').click();
  await byTestId(page, 'sim-reset').click();
  expect((await hints(page)).revealed).toEqual(texts.slice(0, 2));
  expect(await storage(page), 'nothing is saved').toEqual(before);

  // Another level, then this one again: they're gone.
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), loadFixture('levels/m6-valid.json'));
  expect(await hints(page)).toMatchObject({ total: 0, revealed: [] });
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), helpLevel());
  expect(await hints(page)).toMatchObject({ total: 3, revealed: [] });
  await expect(byTestId(page, 'hint-button')).toHaveText('Hint (3 left)');
  expect(await storage(page)).toEqual(before);
});
