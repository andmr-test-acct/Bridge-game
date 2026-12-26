// Revised 2026-12-25 (M23, Force Analysis; the user agreed): "stretched", was "pulled" (AC-M23-69, 72).
// M19b1 acceptance: the colours are explained in plain words (AC-M19-14).
//
// Contract (docs/acceptance/M19-usability.md, "M19b"):
//   `analysis-legend` reads "Blue: being stretched · Red: being squeezed · Grey: loose", with the title attribute
//   "Stretched is tension, squeezed is compression, loose is slack.". `analysis-legend-stone` is unchanged.
//   `member-tooltip` reads "<ID>: stretched|squeezed <f> kN · can take <c> kN · <n>% used".
//   Force Analysis opens on "% of capacity" (`analysis-mode-capacity` pressed, colourMode 'capacity'); the mode lasts the session.
//   data-testid "analysis-mode-note": "Darker means closer to breaking." (% of capacity) or "Darkest is your hardest-working piece,
//   even if it's safe." (Scaled).
import { expect, test, type Page } from '@playwright/test';
import type { Design } from '../../../src/core/design';
import { analysis, byTestId, loadFixture, moveTo, useTestBuild } from '../../support/game';
import { analysisM13, overlaps, type Rect } from '../../support/hook-m13';
import { startLevelById } from '../../support/level-by-id';
import { openApp, useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { V_IPAD, V_LAPTOP, type Viewport } from '../../support/m14e-states';

const build = useTestBuild();
const LEGEND = 'Blue: being stretched · Red: being squeezed · Grey: loose';
const TITLE = 'Stretched is tension, squeezed is compression, loose is slack.';
const NOTE_CAPACITY = 'Darker means closer to breaking.';
const NOTE_SCALED = "Darkest is your hardest-working piece, even if it's safe.";
const BRIDGE = loadFixture<Design>('m19/joined-1.5m.json');
const norm = (s: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();

async function openAnalysis(page: Page, vp: Viewport = V_LAPTOP, bridge: unknown = BRIDGE) {
  await openAt(page, build.url(), vp.size, 'first-crossing');
  await useDesign(page, bridge);
  await byTestId(page, 'analysis-toggle').click();
  await expect(byTestId(page, 'analysis-legend')).toBeVisible();
}

test('AC-M19-14: the legend says it in plain words, with the engineering terms in its title', async ({ page }) => {
  await openAnalysis(page);
  await expect.poll(async () => norm(await byTestId(page, 'analysis-legend').textContent())).toBe(LEGEND);
  await expect(byTestId(page, 'analysis-legend')).toHaveAttribute('title', TITLE);
});

test('AC-M19-14: the tooltip says "squeezed" or "stretched", what the piece can take and how much is used', async ({ page }) => {
  await openAnalysis(page);
  const info = await analysis(page);
  await moveTo(page, { x: 4, y: 1.5 });
  await expect(byTestId(page, 'member-tooltip')).toHaveText('M14: squeezed 21.9 kN · can take 61.7 kN · 36% used');
  const stretched = info.members.find((m) => m.id === 'M2')!;
  expect(stretched.state, 'fixture check: the road is stretched').toBe('tension');
  await moveTo(page, { x: 3, y: 0 });
  await expect(byTestId(page, 'member-tooltip')).toHaveText(
    `M2: stretched ${Math.abs(stretched.force).toFixed(1)} kN · can take ${stretched.capacity.toFixed(1)} kN · ${Math.round(stretched.utilisation * 100)}% used`,
  );
});

test('AC-M19-14: it opens on % of capacity, says what that means, and keeps your choice for the session', async ({ page }) => {
  test.setTimeout(60_000);
  await openAnalysis(page);
  const pressed = async (mode: 'capacity' | 'scaled') => {
    await expect(byTestId(page, `analysis-mode-${mode}`)).toHaveAttribute('aria-pressed', 'true');
    await expect(byTestId(page, `analysis-mode-${mode === 'capacity' ? 'scaled' : 'capacity'}`)).toHaveAttribute('aria-pressed', 'false');
    expect((await analysisM13(page)).colourMode).toBe(mode);
  };
  await pressed('capacity');
  await expect(byTestId(page, 'analysis-mode-note')).toHaveText(NOTE_CAPACITY);
  await expect(byTestId(page, 'analysis-mode-note')).toBeVisible();

  await byTestId(page, 'analysis-mode-scaled').click();
  await pressed('scaled');
  await expect(byTestId(page, 'analysis-mode-note')).toHaveText(NOTE_SCALED);

  await byTestId(page, 'analysis-toggle').click();
  await byTestId(page, 'analysis-toggle').click();
  await pressed('scaled');
  await byTestId(page, 'analysis-toggle').click();
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, 'first-crossing');
  await useDesign(page, BRIDGE);
  await byTestId(page, 'analysis-toggle').click();
  await pressed('scaled');

  await page.reload();
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, BRIDGE);
  await byTestId(page, 'analysis-toggle').click();
  await pressed('capacity');
});

for (const vp of [V_LAPTOP, V_IPAD] as Viewport[]) {
  test.describe(vp.name, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M19-14: ${vp.name}: the bar still fits, with nothing overlapping, in both modes`, async ({ page }) => {
      // Pieces over their limit and the vehicle slider put the most into the bar.
      await openAnalysis(page, vp, loadFixture('m19/joined-half-metre.json'));
      await page.selectOption('[data-testid="load-case"]', 'vehicle');
      await page.locator('[data-testid="vehicle-position"]').fill('0.38');
      await expect(byTestId(page, 'analysis-overloaded'), 'fixture check: a piece over its limit').toBeVisible();
      for (const mode of ['capacity', 'scaled']) {
        await byTestId(page, `analysis-mode-${mode}`).click();
        await expect(byTestId(page, 'analysis-mode-note')).toBeVisible();
        const got = await byTestId(page, 'analysis-bar').evaluate((bar) => ({
          bar: bar.getBoundingClientRect().toJSON() as { x: number; y: number; width: number; height: number },
          spill: bar.scrollWidth - bar.clientWidth,
          parts: [...bar.querySelectorAll<HTMLElement>(':scope > *, [data-testid="analysis-mode-note"]')]
            .filter((e) => e.offsetParent !== null && e.getBoundingClientRect().width > 0)
            .map((e) => ({ name: e.dataset.testid ?? e.className, rect: e.getBoundingClientRect().toJSON() as { x: number; y: number; width: number; height: number } })),
        }));
        expect(got.spill, `${mode}: nothing cut off`).toBeLessThanOrEqual(1);
        expect(got.bar.x, mode).toBeGreaterThanOrEqual(0);
        expect(got.bar.x + got.bar.width, mode).toBeLessThanOrEqual(vp.size.width + 0.5);
        const top = (await byTestId(page, 'tool-build').boundingBox())!;
        expect(overlaps(got.bar as Rect, top), `${mode}: clear of the toolbar`).toBe(false);
        for (const [i, a] of got.parts.entries()) {
          for (const b of got.parts.slice(i + 1)) {
            const nested = await page.evaluate(
              ([x, y]) => {
                const q = (n: string) => document.querySelector(`[data-testid="analysis-bar"] [data-testid="${n}"]`);
                const p = q(x);
                const c = q(y);
                return !!p && !!c && (p.contains(c) || c.contains(p));
              },
              [a.name, b.name],
            );
            if (!nested) expect(overlaps(a.rect as Rect, b.rect as Rect), `${mode}: ${a.name} and ${b.name}`).toBe(false);
          }
        }
      }
    });
  });
}
