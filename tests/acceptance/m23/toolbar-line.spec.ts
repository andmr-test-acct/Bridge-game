// The new toolbar (H+ Light): where the short messages sit (AC-M23-83). What they say, and when, is toolbar-line.test.ts. Contract:
// support/toolbar-page.ts.
import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS } from '../../support/hook-m20';
import { startLevelById } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { barBox, bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, openToolbar, press, type Box, type View } from '../m20/support/toolbar';
import { triangles } from './support/fix';
import { levelOf, pause } from './support/fix-page';
import { onPiece } from './support/forces-page';
import { box, covers, inside, pressScene, sceneBoxes, words } from './support/page';
import { say, T } from './support/toolbar-words';

const build = useTestBuild();
const STEEL = 'stronger-stuff';
const LEVELS = [...MAIN_IDS, 'stone-arch', 'stone-viaduct', 'railway-truss'];

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-83: ${view.name}: on every level it’s just under the toolbar, whole, on one line, and covers no part of the build area and no panel`, async ({ page }) => {
      test.setTimeout(90_000);
      await openToolbar(page, build.url(), LEVELS[0], 'm18-before-m18-all-ten');
      const line = byTestId(page, 'tool-line');
      for (const id of LEVELS) {
        if (id !== LEVELS[0]) {
          await byTestId(page, 'levels-button').click();
          await startLevelById(page, id);
        }
        await expect(line, `${id}: idle in Build`).toBeHidden();
        for (const folded of [false, true]) {
          if (folded) await byTestId(page, 'left-rail-toggle').click();
          await press(page, view, folded ? 'tool-erase' : 'tool-select');
          await expect(line).toHaveText(say(folded ? T.line.erase : T.line.pick, { touch: view.touch }));
          const b = await box(page, 'tool-line');
          const bar = await barBox(page);
          const where = `${id}, the panel ${folded ? 'folded' : 'open'}`;
          expect.soft([b.y >= bottom(bar) - 0.5, b.y - bottom(bar) <= 20, inside(b, { x: 0, y: 0, ...view.size }), b.height < 44], `${where}: just under the toolbar`).toEqual([true, true, true, true]);
          const others: [string, Box][] = [['the build area', (await sceneBoxes(page)).buildArea], ['the left panel', (await page.locator('.left-rail').boundingBox())!]];
          expect.soft(others.filter(([, o]) => covers(b, o)).map(([name]) => name), where).toEqual([]);
        }
        await byTestId(page, 'left-rail-toggle').click();
      }
    });

    test(`AC-M23-83: ${view.name}: it takes no presses, is read out, and its first words are bold where they say what’s picked`, async ({ page }) => {
      await openToolbar(page, build.url(), STEEL);
      await useDesign(page, triangles(levelOf(STEEL), 1, 'wood'));
      const line = byTestId(page, 'tool-line');
      await press(page, view, 'tool-select');
      await expect(line).toBeVisible();
      const b = await box(page, 'tool-line');
      expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.tagName, [b.x + b.width / 2, b.y + b.height / 2]), 'a press goes through it').toBe('CANVAS');
      expect(await line.evaluate((e) => !!e.closest('[role="status"], [aria-live="polite"]'))).toBe(true);
      await pressScene(page, view, await page.evaluate((p) => window.__bridgeTest!.screenToWorld(p), await onPiece(page, 'M12')));
      expect(await words(page, 'tool-line')).toBe(say(T.line.piece));
      const bold = () =>
        line.evaluate((e) => {
          const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
          const out: [string, number][] = [];
          for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.textContent!.trim()) out.push([n.textContent!.trim(), Number(getComputedStyle(n.parentElement!).fontWeight)]);
          return out;
        });
      const [first, second] = await bold();
      expect([first[0], first[1] > (second?.[1] ?? 1000)], 'bold').toEqual(['Wood picked.', true]);
      await pause(page, view);
      await press(page, view, 'material-steel');
      await expect(line, 'done').toBeHidden();
    });
  });
