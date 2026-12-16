// M5 acceptance (added 2026-11-21 from M7 play-testing): what you see when a soil anchor governs the worst case
// (AC-M5-28), and "% across" in Force Analysis's words (AC-M5-29).
//
// Contract: the explainer ("analysis-explainer") names what governs the worst case: "...(front wheels N% across):
// soil anchor A1 at P% of its pull-out capacity." or "...: member M5 at P% of its capacity." The soil-anchor label
// ("anchor-label-<id>") has class "over" above 100%, and getDrawnArrows() marks that anchor's reaction arrow
// `overloaded: true` (drawn in the danger colour). The vehicle-position slider has a label
// ("vehicle-position-label") with the front wheels' position in the same words as the explainer.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { analysis, byTestId, drawnArrows, openLevel, useTestBuild } from '../../support/game';
import { REPO_ROOT } from '../../support/repo';

const build = useTestBuild();
const levelJson = (n: number) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, `src/levels/l0${n}.json`), 'utf8')) as { reference: { members: { material: string }[] } };

// Revised 2026-12-16 (M15): Soft ground's new reference has struts to the lower anchors and passes in steel, so the steel
// check uses the old two-anchor reference (tests/fixtures/validation/fragile.json) on today's level.
const OLD_SOFT_REFERENCE = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/validation/fragile.json'), 'utf8')).reference as { members: { material: string }[] };

async function openWithReference(page: import('@playwright/test').Page, n: number, steel = false) {
  const level = levelJson(n);
  const design = structuredClone(steel && n === 2 ? OLD_SOFT_REFERENCE : level.reference);
  if (steel) for (const m of design.members) if (m.material === 'wood') m.material = 'steel';
  await openLevel(page, build.url(), level);
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(design));
  await byTestId(page, 'analysis-toggle').click();
}

test('AC-M5-28: on level 2 in steel the worst case shows soil anchor A1 over capacity, named and drawn in the danger colour', async ({ page }) => {
  await openWithReference(page, 2, true);
  const a = await analysis(page);
  expect(a.loadCase).toBe('envelope');
  const a1 = a.reactions.find((r) => r.id === 'A1')!;
  expect(a1.utilisation!).toBeGreaterThan(1);
  const explainer = byTestId(page, 'analysis-explainer');
  await expect(explainer).toContainText(`soil anchor A1 at ${Math.round(a1.utilisation! * 100)}% of its pull-out capacity`);
  await expect(explainer).toContainText(/front wheels \d+% across/);
  await expect(byTestId(page, 'anchor-label-A1')).toHaveClass(/\bover\b/);
  const arrows = (await drawnArrows(page)) as { kind: string; id: string; overloaded?: boolean }[];
  expect(arrows.find((x) => x.kind === 'reaction' && x.id === 'A1')?.overloaded).toBe(true);
  expect(arrows.find((x) => x.kind === 'reaction' && x.id === 'A2')?.overloaded).toBe(false);
});

test('AC-M5-28: when a member governs, the explainer names the member', async ({ page }) => {
  await openWithReference(page, 1);
  await expect(byTestId(page, 'analysis-explainer')).toContainText(/: member \S+ at \d+% of its capacity\./);
});

test('AC-M5-29: the slider label and the explainer give the front wheels’ position across the gap', async ({ page }) => {
  await openWithReference(page, 1);
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await byTestId(page, 'vehicle-position').fill('0.3');
  const label = byTestId(page, 'vehicle-position-label');
  await expect(label).toHaveText(/^front wheels \d+% across$/);
  const text = (await label.textContent())!;
  await expect(byTestId(page, 'analysis-explainer')).toContainText(text);
  await byTestId(page, 'vehicle-position').fill('0.97');
  await expect(label).toHaveText(/^front wheels past the far bank, rear wheels \d+% across$/);
});
