// M33 [Browser]: the names (AC-M33-01), what each choice says (02), the scale and compare lines (03), and that nothing old is left
// (06; the numbers are pinned by tests/acceptance/m23/forces-all.spec.ts and words.test.ts). Contract: support/words.ts.
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, useTestBuild } from '../../support/game';
import { openFreeBuild } from '../../support/free-build';
import { revealTo, showGuide } from '../../support/help';
import { startLevelById } from '../../support/level-by-id';
import { openApp, useDesign } from '../../support/loop';
import { contextOf, LAPTOP, press } from '../m20/support/toolbar';
import { openForces, strip } from '../m23/support/forces-page';
import { BRIDGES } from './support/bridges';
import { CASES, COMPARE_LINE, LABEL, MODES, OLD_WORDS, SCALE_LIMIT, SELF_TEXT, TOOLTIP, scaleCompare, wholeCrossing } from './support/words';

const build = useTestBuild();
test.use(contextOf(LAPTOP));

const open = (page: Page, name: string) => openForces(page, build.url(), LAPTOP, BRIDGES[name].level, BRIDGES[name].design(), 'all');
const select = (page: Page, loadCase: string) => page.selectOption('[data-testid="load-case"]', loadCase);
const explainer = (page: Page) => byTestId(page, 'analysis-explainer');
/** The parts of getAnalysis() that the shared type leaves out. */
const more = (page: Page) => page.evaluate(() => window.__bridgeTest!.getAnalysis() as unknown as { critical: { kind: 'member' | 'anchor'; utilisation: number }; positionText: string });

async function expectNames(page: Page) {
  const bar = byTestId(page, 'analysis-bar');
  await expect(bar.locator('.label')).toHaveText(LABEL);
  await expect(byTestId(page, 'load-case')).toHaveAttribute('aria-label', LABEL);
  await expect(byTestId(page, 'load-case').locator('option')).toHaveText(CASES);
  await expect(byTestId(page, 'analysis-mode-scaled')).toHaveText(MODES.scaled);
  await expect(byTestId(page, 'analysis-mode-capacity')).toHaveText(MODES.capacity);
}

async function openCompare(page: Page) {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await revealTo(page, 4);
  await showGuide(page, 'full');
  if (!(await byTestId(page, 'why-compare').isVisible())) await byTestId(page, 'why-toggle').click();
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
}

test('AC-M33-01: the new names; what each does, which is on at first and what’s remembered are as before', async ({ page }) => {
  await open(page, 'a car, a piece hardest');
  await expectNames(page);
  expect(await byTestId(page, 'load-case').locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value))).toEqual(['self-weight', 'vehicle', 'envelope']);
  await expect(byTestId(page, 'load-case')).toHaveValue('envelope');
  await expect(byTestId(page, 'analysis-mode-capacity')).toHaveAttribute('aria-pressed', 'true');
  await select(page, 'vehicle');
  await press(page, LAPTOP, 'analysis-mode-scaled');
  await press(page, LAPTOP, 'forces-close');
  await press(page, LAPTOP, 'analysis-toggle');
  await expect(byTestId(page, 'load-case')).toHaveValue('vehicle');
  await expect(byTestId(page, 'analysis-mode-scaled')).toHaveAttribute('aria-pressed', 'true');
  expect((await analysis(page)).loadCase).toBe('vehicle');
});

test('AC-M33-01: the same names in Free build', async ({ page }) => {
  await openApp(page, build.url());
  await openFreeBuild(page);
  await press(page, LAPTOP, 'analysis-toggle');
  await press(page, LAPTOP, 'forces-all');
  await expectNames(page);
});

test('AC-M33-01: the same names in the compare view', async ({ page }) => {
  await openCompare(page);
  await expectNames(page);
});

for (const name of ['a car, a piece hardest', 'a truck, a support hardest', 'a train', 'two trucks, a piece hardest'])
  test(`AC-M33-02: ${name}: each choice says what it shows`, async ({ page }) => {
    const b = BRIDGES[name];
    await open(page, name);
    const { critical } = await more(page);
    expect(critical.kind === 'anchor', 'fixture check').toBe(b.support);
    await expect(explainer(page)).toHaveText(wholeCrossing(b.the, critical.utilisation, b.support));
    await select(page, 'self-weight');
    await expect(explainer(page)).toHaveText(SELF_TEXT);
    await select(page, 'vehicle');
    await byTestId(page, 'vehicle-position').fill('0.4');
    const where = (await more(page)).positionText;
    await expect(explainer(page)).toHaveText(new RegExp(`^The bridge's own weight, and the ${b.the} with ${b.the === 'trucks' ? '(its|their)' : 'its'} ${where}\\.$`));
  });

test('AC-M33-03: the scale lines', async ({ page }) => {
  await open(page, 'a truck, a piece hardest');
  await expect(byTestId(page, 'analysis-scale')).toHaveText(SCALE_LIMIT);
  await press(page, LAPTOP, 'analysis-mode-scaled');
  const max = Math.max(...(await analysis(page)).members.filter((m) => m.state !== 'slack').map((m) => m.utilisation));
  expect(Math.round(max * 100), 'fixture check: the worked example').toBe(74);
  await expect(byTestId(page, 'analysis-scale')).toHaveText(scaleCompare(max));
});

test('AC-M33-03: the compare view’s line', async ({ page }) => {
  await openCompare(page);
  await select(page, 'envelope');
  await expect(byTestId(page, 'analysis-compare-note')).toHaveText(COMPARE_LINE);
});

/** Everything Force Analysis says just now: what's in the strip (or the bar), its names for screen readers, and the supports' labels. */
const saying = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const out: string[] = [];
    const roots = document.querySelectorAll('[data-testid="forces-panel"]:not([hidden]), [data-testid="analysis-bar"], [data-testid="member-tooltip"]:not([hidden]), [data-testid^="anchor-label-"]');
    for (const root of roots) {
      for (const e of [root, ...root.querySelectorAll('*')]) {
        if (e.closest('[hidden]')) continue;
        for (const n of e.childNodes) if (n.nodeType === Node.TEXT_NODE) out.push(n.textContent!);
        for (const a of ['aria-label', 'title']) if (e.hasAttribute(a)) out.push(e.getAttribute(a)!);
      }
      out.push((root as HTMLElement).textContent!);
    }
    return out;
  });
const oldIn = (said: string[]) => OLD_WORDS.flatMap((re) => said.filter((s) => re.test(s)).map((s) => `${re}: ${s.trim().slice(0, 100)}`));

for (const name of ['a car, a piece hardest', 'a truck, a support hardest'])
  test(`AC-M33-06: ${name}: no old name is left in any load case, scale or joint`, async ({ page }) => {
    await open(page, name);
    await press(page, LAPTOP, 'tool-select');
    const all: string[] = [];
    for (const joint of ['A1', 'busiest']) {
      const at = await page.evaluate((j) => {
        const hook = window.__bridgeTest!;
        const d = hook.getDesign();
        const n = (id: string) => d.members.filter((m) => m.a === id || m.b === id).length;
        const p = j === 'A1' ? hook.getLevel().anchors.find((a) => a.id === j)! : [...d.joints].sort((a, b) => n(b.id) - n(a.id))[0];
        return hook.worldToScreen(p);
      }, joint);
      await page.mouse.click(at.x, at.y);
      for (const loadCase of ['envelope', 'vehicle', 'self-weight']) {
        await select(page, loadCase);
        await expect(byTestId(page, 'fbd-panel')).toBeVisible();
        all.push(...(await saying(page)));
      }
    }
    await press(page, LAPTOP, 'analysis-mode-scaled');
    all.push(...(await saying(page)));
    expect(all.join('\n'), 'fixture check: the joint and the pieces were read').toMatch(/ΣFx/);
    expect([...new Set(oldIn(all))]).toEqual([]);
    await expect(strip(page)).toBeVisible();
  });

test('AC-M33-06: no old name is left in the compare view', async ({ page }) => {
  await openCompare(page);
  const all: string[] = [];
  for (const loadCase of ['envelope', 'vehicle', 'self-weight']) {
    await select(page, loadCase);
    all.push(...(await saying(page)));
  }
  expect(all.length, 'fixture check').toBeGreaterThan(10);
  expect([...new Set(oldIn(all))]).toEqual([]);
});

test('AC-M33-06: the toolbar tooltip', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
  await expect(byTestId(page, 'analysis-toggle')).toHaveAttribute('title', TOOLTIP);
});
