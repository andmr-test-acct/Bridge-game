// M14e1 acceptance, a way back to hidden hints (AC-M14-35's [Browser] part; revises AC-M8-01's wording). docs/acceptance/M14-visual-polish.md.
//
// Contract: with all four hints revealed in Build, while the hint panel is hidden (`hint-toggle` reads "Show hints (4)") or the left rail
// is collapsed (`left-rail-toggle`), `hint-button` reads "Show hints", is enabled and has the title "Show your hints again". Pressing it
// opens the rail if collapsed, expands the panel (`hint-toggle` reads "Hide hints") and scrolls the panel so hint 4's item (data-index
// "4") with its buttons lies inside `hint-panel`; then it reads "No more hints" and is disabled. With fewer than four revealed it
// reveals the next hint as before. In Test mode, on the result panel and in the replay it is disabled and keeps the label it had in
// Build. Its box is the same for "Hint (N left)", "No more hints" and "Show hints": width 94.5 px on the iPad (touch), 96.5 px on the
// laptop (the width of "No more hints", measured today with the pinned font), and Speed and Test don't move.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, useTestBuild } from '../../support/game';
import { hintItem, revealTo, showGuide } from '../../support/help';
import { hints } from '../../support/hook-m08';
import { contains } from '../../support/hook-m13';
import { bundledLevelJson } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { openReplay } from '../../support/replay';
import { V_IPAD, V_LAPTOP, near, type Viewport } from '../../support/m14e-states';
import { hintLeft } from '../../support/hint-label'; // M23 revision (AC-M23-88)

const build = useTestBuild();
const hintButton = (page: Page) => byTestId(page, 'hint-button');

/** Open First crossing with all four hints revealed, the full guide on and "Why this works" open, so the panel is long enough to scroll. */
async function allFour(page: Page, vp: Viewport) {
  await openAt(page, build.url(), vp.size, 'first-crossing');
  await revealTo(page, 4);
  await showGuide(page, 'full');
  await byTestId(page, 'why-toggle').click();
  await expect(hintButton(page)).toHaveText('No more hints');
  await expect(hintButton(page)).toBeDisabled();
}

async function expectItem4InView(page: Page, where: string) {
  const item = hintItem(page, 4);
  // Revised 2026-12-09 (M14e1 build; the user agreed; AC-M14-35's dated note): an item that fits the panel is fully in view; one taller
  // than the panel (hint 4 with "Why this works" open on the iPad: 545 px in a 503 px panel) has its top at the panel's top (within 8 px) instead.
  // Its buttons are in view either way (below).
  await expect
    .poll(async () => {
      const panel = (await byTestId(page, 'hint-panel').boundingBox())!;
      const box = (await item.boundingBox())!;
      if (box.height <= panel.height + 1) return contains(panel, box, 1);
      // Its top is inside the panel, just below the panel's 2 px border (probed 2026-12-09: 2.1 px below the edge); allow up to 8 px.
      return box.y - panel.y >= -1 && box.y - panel.y <= 8;
    }, `${where}: hint 4 fully in view, or its top at the panel's top if it's taller than the panel`)
    .toBe(true);
  for (const b of await item.locator('button').all()) {
    if (await b.isVisible()) expect(contains((await byTestId(page, 'hint-panel').boundingBox())!, (await b.boundingBox())!, 1), `${where}: a button of hint 4 is in view`).toBe(true);
  }
}

for (const vp of [V_LAPTOP, V_IPAD] as Viewport[]) {
  test.describe(vp.name, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M14-35: ${vp.name}: with the hints hidden, "Show hints" expands the panel at hint 4; then "No more hints", disabled`, async ({ page }) => {
      test.setTimeout(60_000);
      await allFour(page, vp);
      await byTestId(page, 'hint-panel').evaluate((el) => el.scrollTo({ top: 0 }));
      await byTestId(page, 'hint-toggle').click();
      await expect(byTestId(page, 'hint-toggle'), 'fixture check: the panel is collapsed').toHaveText('Show hints (4)');
      await expect(hintButton(page)).toHaveText('Show hints');
      await expect(hintButton(page)).toBeEnabled();
      await expect(hintButton(page)).toHaveAttribute('title', 'Show your hints again');
      await hintButton(page).click();
      await expect(byTestId(page, 'hint-toggle')).toHaveText('Hide hints');
      expect((await hints(page)).panelOpen, 'the panel is open').toBe(true);
      await expectItem4InView(page, 'after Show hints');
      await expect(hintButton(page)).toHaveText('No more hints');
      await expect(hintButton(page)).toBeDisabled();
      expect((await hints(page)).revealed, 'no hint was revealed or lost').toBe(4);
    });

    test(`AC-M14-35: ${vp.name}: with the rail collapsed, "Show hints" opens the rail and shows hint 4`, async ({ page }) => {
      test.setTimeout(60_000);
      await allFour(page, vp);
      await byTestId(page, 'left-rail-toggle').click();
      await expect(byTestId(page, 'hint-panel'), 'fixture check: the rail is collapsed').toBeHidden();
      await expect(hintButton(page)).toHaveText('Show hints');
      await expect(hintButton(page)).toBeEnabled();
      await expect(hintButton(page)).toHaveAttribute('title', 'Show your hints again');
      await hintButton(page).click();
      await expect(byTestId(page, 'left-rail-toggle'), 'the rail is open').toHaveAttribute('aria-expanded', 'true');
      await expect(byTestId(page, 'hint-panel')).toBeVisible();
      await expect(byTestId(page, 'hint-toggle')).toHaveText('Hide hints');
      await expectItem4InView(page, 'after Show hints from a collapsed rail');
      await expect(hintButton(page)).toHaveText('No more hints');
      await expect(hintButton(page)).toBeDisabled();
    });

    test(`AC-M14-35: ${vp.name}: with the panel hidden and the rail collapsed, one press brings both back`, async ({ page }) => {
      test.setTimeout(60_000);
      await allFour(page, vp);
      await byTestId(page, 'hint-toggle').click();
      await byTestId(page, 'left-rail-toggle').click();
      await expect(hintButton(page)).toHaveText('Show hints');
      await hintButton(page).click();
      await expect(byTestId(page, 'left-rail-toggle')).toHaveAttribute('aria-expanded', 'true');
      await expect(byTestId(page, 'hint-toggle')).toHaveText('Hide hints');
      await expectItem4InView(page, 'after Show hints from both hidden');
      await expect(hintButton(page)).toBeDisabled();
    });

    test(`AC-M14-35: ${vp.name}: with fewer than four revealed the button works as before, hidden or not`, async ({ page }) => {
      test.setTimeout(60_000);
      await openAt(page, build.url(), vp.size, 'first-crossing');
      await revealTo(page, 2);
      await byTestId(page, 'hint-toggle').click();
      await expect(byTestId(page, 'hint-toggle')).toHaveText('Show hints (2)');
      await expect(hintButton(page), 'two left, so not "Show hints"').toHaveText(hintLeft(2));
      await hintButton(page).click();
      if (await byTestId(page, 'hint-confirm').isVisible()) await byTestId(page, 'hint-confirm-ok').click();
      await expect.poll(async () => (await hints(page)).revealed, 'the next hint is revealed').toBe(3);
      await expect(byTestId(page, 'hint-toggle'), 'and the panel expands').toHaveText('Hide hints');
      await expect(hintButton(page)).toHaveText(hintLeft(1));
    });

    test(`AC-M14-35: ${vp.name}: in Test mode, on the result panel and in the replay it is disabled and keeps the label it had in Build`, async ({ page }) => {
      test.setTimeout(90_000);
      await allFour(page, vp);
      await byTestId(page, 'hint-toggle').click();
      await expect(hintButton(page)).toHaveText('Show hints');
      await useDesign(page, bundledLevelJson('first-crossing').reference);
      await byTestId(page, 'test-start').click();
      await expect(byTestId(page, 'sim-bar')).toBeVisible();
      await expect(hintButton(page), 'Test mode').toBeDisabled();
      await expect(hintButton(page), 'Test mode: the Build label').toHaveText('Show hints');
      const panel = byTestId(page, 'result-panel');
      await fastForwardUntil(page, () => panel.isVisible());
      await expect(panel).toBeVisible({ timeout: 30_000 });
      await expect(hintButton(page), 'the result panel').toBeDisabled();
      await expect(hintButton(page), 'the result panel: the Build label').toHaveText('Show hints');
      await openReplay(page);
      await expect(hintButton(page), 'the replay').toBeDisabled();
      await expect(hintButton(page), 'the replay: the Build label').toHaveText('Show hints');
    });

    test(`AC-M14-35: ${vp.name}: the button's box is the same for every label, and Speed and Test don't move`, async ({ page }) => {
      test.setTimeout(60_000);
      await openAt(page, build.url(), vp.size, 'first-crossing');
      const ids = ['hint-button', 'test-speed', 'test-start'];
      const boxes = async () => {
        const out: Record<string, number[]> = {};
        for (const id of ids) {
          const b = (await byTestId(page, id).boundingBox())!;
          out[id] = [b.x, b.y, b.width, b.height];
        }
        return out;
      };
      const labelled = async (label: string | RegExp) => {
        await expect(hintButton(page)).toHaveText(label);
        expect(await hintButton(page).evaluate((b) => b.scrollWidth - b.clientWidth), `"${label}" fits`).toBeLessThanOrEqual(0.5); // M20a revision: was a width in px
        return boxes();
      };
      const first = await labelled(hintLeft(4));
      const seen: Record<string, number[]>[] = [first];
      await revealTo(page, 1);
      seen.push(await labelled(hintLeft(3)));
      await revealTo(page, 4);
      seen.push(await labelled('No more hints'));
      await byTestId(page, 'hint-toggle').click();
      seen.push(await labelled('Show hints'));
      for (const [i, s] of seen.entries()) for (const id of ids) for (let k = 0; k < 4; k++) expect(near(s[id][k], first[id][k], 0.5), `label ${i}: ${id} [${['x', 'y', 'w', 'h'][k]}] was ${first[id][k]}, now ${s[id][k]}`).toBe(true);
    });
  });
}
