// M30, the How hard? key (AC-M30-07). Its words are src/learning/forces.ts's `hardKey`, shown in "forces-key" (entries [data-key]).
import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { byTestId, useTestBuild } from '../../support/game';
import { REPO_ROOT } from '../../support/repo';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, type View } from '../m20/support/toolbar';
import { openForces, strip } from '../m23/support/forces-page';

const build = useTestBuild();
const REFERENCE = (JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels/l01.json'), 'utf8')) as { reference: unknown }).reference;

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M30-07: ${view.name}: the key reads Near its limit, Working hard, Far from its limit, in today’s colors, and the strip doesn’t scroll`, async ({ page }) => {
      await openForces(page, build.url(), view, 'first-crossing', REFERENCE);
      const entries = byTestId(page, 'forces-key').locator('[data-key]');
      await expect(entries).toHaveText(['Near its limit', 'Working hard', 'Far from its limit']);
      expect(await entries.evaluateAll((all) => all.map((e) => e.getAttribute('data-key')))).toEqual(['near', 'warn', 'ok']);
      const swatches = await byTestId(page, 'forces-key').locator('i').evaluateAll((all) => all.map((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).backgroundImage !== 'none']));
      expect(swatches).toEqual([
        ['rgb(229, 57, 53)', true],
        ['rgb(251, 192, 45)', false],
        ['rgb(67, 160, 71)', false],
      ]);
      expect(await strip(page).evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight].map((d) => d <= 1))).toEqual([true, true]);
    });
  });
