// M13 acceptance: cards lead with plain words, in the panel (AC-M13-19), and text in panels can be selected and copied
// (AC-M13-21).
//
// Contract (docs/acceptance/M13-usability.md, UI test IDs): "card-why" shows the plain lead; "card-physics-toggle"
// (aria-expanded, collapsed for every new card) opens "card-physics", which holds the M9 Why text; getExplanation()
// gains `physics`. user-select is `text` on card-context, card-title, card-what, card-why, card-physics,
// card-fix-option, each hint's text, why-text, why-fact, the level note, result-level, result-status, result-cost,
// result-thresholds, failure-banner and the assisted and hints lines; selecting one gives a selection whose text is
// its text. The canvas, buttons, the toolbar, the HUD and the tiles stay `none`, and drags on the canvas select nothing.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { explanationM13 } from '../../support/hook-m13';
import { M9_CARDS, PLAIN } from '../../support/cards-m13';
import { failFixture, openExplain } from '../../support/explain';
import { loadSolution, revealTo } from '../../support/help';
import { startLevelById } from '../../support/level-by-id';
import { openApp, runTest } from '../../support/loop';

const build = useTestBuild();
const userSelect = (l: Locator) => l.first().evaluate((el) => getComputedStyle(el).userSelect || (getComputedStyle(el) as unknown as Record<string, string>).webkitUserSelect);
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

// ---- AC-M13-19 ----

test('AC-M13-19: the card shows its plain lead; The physics is collapsed, and opens to M9’s Why; a new card starts collapsed again', async ({ page }) => {
  test.setTimeout(90_000);
  await failFixture(page, build.url(), 'long-wood-strut');
  await openExplain(page);
  await expect(byTestId(page, 'card-why')).toHaveText(PLAIN.buckling.why);
  const toggle = byTestId(page, 'card-physics-toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(byTestId(page, 'card-physics')).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(byTestId(page, 'card-physics')).toHaveText(M9_CARDS().buckling!.why);
  expect((await explanationM13(page))!.physics).toBe(M9_CARDS().buckling!.why);

  await byTestId(page, 'result-back').click();
  await runTest(page);
  await openExplain(page);
  await expect(byTestId(page, 'card-physics-toggle'), 'a new card: collapsed').toHaveAttribute('aria-expanded', 'false');
  await expect(byTestId(page, 'card-physics')).toBeHidden();
});

// ---- AC-M13-21 ----

async function expectSelectable(page: Page, l: Locator, what: string) {
  await expect(l.first(), `${what} is shown`).toBeVisible();
  expect(await userSelect(l), `${what}: user-select`).toBe('text');
  await l.first().click({ clickCount: 3 });
  const sel = await page.evaluate(() => window.getSelection()?.toString() ?? '');
  const text = (await l.first().innerText()) ?? '';
  // M20b revision: each star target has its own line (AC-M20-34), and a triple click selects one line.
  if (what === 'result-thresholds') expect(text.split('\n').map(norm), `${what}: selecting it gives one of its lines`).toContain(norm(sel));
  else expect(norm(sel), `${what}: selecting it gives its text`).toBe(norm(text));
  await page.evaluate(() => window.getSelection()?.removeAllRanges());
}

test('AC-M13-21: the explanation’s text and the result panel’s text can be selected', async ({ page }) => {
  test.setTimeout(90_000);
  await failFixture(page, build.url(), 'long-wood-strut');
  for (const id of ['result-level', 'result-status', 'result-cost', 'result-thresholds', 'failure-banner']) await expectSelectable(page, byTestId(page, id), id);
  await openExplain(page);
  await byTestId(page, 'card-physics-toggle').click();
  for (const id of ['card-context', 'card-title', 'card-what', 'card-why', 'card-physics', 'card-fix-option']) await expectSelectable(page, byTestId(page, id), id);
});

test('AC-M13-21: hints, Why this works, the level note and the result’s help lines can be selected; the canvas, buttons, toolbar, HUD and tiles can’t', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  expect(await userSelect(byTestId(page, 'level-tile')), 'tiles').toBe('none');
  await startLevelById(page, 'first-crossing');
  await expectSelectable(page, byTestId(page, 'level-note'), 'the level note');
  await revealTo(page, 4);
  await expectSelectable(page, page.locator('[data-testid="hint-item"][data-index="1"] .hint-text, [data-testid="hint-item"][data-index="1"] p').first(), 'hint 1’s text');
  await byTestId(page, 'why-toggle').click();
  await expectSelectable(page, byTestId(page, 'why-text'), 'why-text');
  await expectSelectable(page, byTestId(page, 'why-fact'), 'why-fact');
  for (const [what, l] of [
    ['the canvas', byTestId(page, 'scene-canvas')],
    ['a button', byTestId(page, 'tool-build')],
    ['the toolbar', page.locator('.toolbar')],
    ['the HUD', page.locator('.hud')],
  ] as const) expect(await userSelect(l), what).toBe('none');

  // A drag across the canvas selects nothing.
  const c = (await byTestId(page, 'scene-canvas').boundingBox())!;
  await page.mouse.move(c.x + c.width * 0.6, c.y + c.height * 0.5);
  await page.mouse.down({ button: 'middle' });
  await page.mouse.move(c.x + c.width * 0.7, c.y + c.height * 0.6, { steps: 5 });
  await page.mouse.up({ button: 'middle' });
  expect(await page.evaluate(() => window.getSelection()?.toString() ?? '')).toBe('');

  await loadSolution(page);
  await runTest(page);
  for (const id of ['result-assisted', 'result-hints']) await expectSelectable(page, byTestId(page, id), id);
});
