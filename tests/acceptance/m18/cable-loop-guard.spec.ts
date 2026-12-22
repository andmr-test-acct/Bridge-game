// M18 acceptance: Force Analysis and a test run with a design whose cables never settle (AC-M18-45). The solver's own
// checks, and what the fixture is, are in cable-loop-guard.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { expectNoProblems, trackProblems } from '../../support/browser';
import { analysis, byTestId, loadFixture, useTestBuild } from '../../support/game';
import { explanation } from '../../support/hook-m09';
import { LAPTOP } from '../../support/hook-m13';
import { runTest, useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';

const build = useTestBuild();

async function openWithFixture(page: Page) {
  await openAt(page, build.url(), LAPTOP, 'cable-stays');
  await useDesign(page, loadFixture('designs/cable-loop-cycle.json'));
}

test('AC-M18-45: Force Analysis opens and says not stable, with no error, when the cables never settle', async ({ page }) => {
  const problems = trackProblems(page);
  await openWithFixture(page);
  await byTestId(page, 'analysis-toggle').click();
  await expect(byTestId(page, 'analysis-bar')).toBeVisible();

  for (const loadCase of ['self-weight', 'envelope']) {
    await page.selectOption('[data-testid="load-case"]', loadCase);
    await expect.poll(async () => (await analysis(page)).loadCase).toBe(loadCase);
    expect((await analysis(page)).stable, loadCase).toBe(false);
    await expect(byTestId(page, 'analysis-message'), loadCase).toContainText("This bridge isn't stable");
  }

  // One vehicle position: half-way the cables settle, so the slider is there; moved to the start, they don't.
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await byTestId(page, 'vehicle-position').fill('0.5');
  await expect.poll(async () => (await analysis(page)).stable, 'the truck half-way').toBe(true);
  await byTestId(page, 'vehicle-position').fill('0');
  await expect.poll(async () => (await analysis(page)).stable, 'the truck at the start').toBe(false);
  await expect(byTestId(page, 'analysis-message')).toContainText("This bridge isn't stable");
  expectNoProblems(problems);
});

// The design fails its test (a road piece buckles). Explain asks the static solver about the moment of failure, where the
// cables don't settle, so before the guard pressing it did nothing. (Added 2026-12-22 at the user's request.)
test('AC-M18-45: a test run of that design plays out, and Explain shows the card for its failure, with no error', async ({ page }) => {
  const problems = trackProblems(page);
  await openWithFixture(page);
  const r = await runTest(page);
  expect(r.passed, 'fixture check: the design fails its test').toBe(false);
  await byTestId(page, 'result-explain').click();
  await expect.poll(async () => (await explanation(page))?.rule ?? null, { message: 'the card for the failure', timeout: 5_000 }).toBe('buckling');
  expect((await explanation(page))!.title).toBe('A long member buckled');
  await expect(byTestId(page, 'explain-panel')).toContainText('A long member buckled');
  expectNoProblems(problems);
});
