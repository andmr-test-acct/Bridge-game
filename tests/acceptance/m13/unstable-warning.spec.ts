// M13 acceptance: an unstable design's warning is always in view and says why nothing is shown (AC-M13-25; revises
// AC-M4-16). Design mock-up: docs/design/fa-unstable-mockup.jpg (version 2).
//
// Contract (docs/acceptance/M13-usability.md, AC-M13-25):
//   With Force Analysis open and getAnalysis().stable === false, "analysis-bar" shows only "load-case" and
//   "analysis-message", on its first row. "vehicle-position", "vehicle-position-label", "analysis-legend" (a NEW test ID
//   on the Tension / Compression / Slack legend), "analysis-scale", "analysis-explainer" and the colour-mode toggles
//   "analysis-mode-scaled" and "analysis-mode-capacity" (AC-M13-16) are hidden (not visible; absent also counts).
//   The whole of "analysis-message" lies inside the bar's visible box (scrollTop 0), within 1 px, the bar at most 72 px
//   high, at 1024 × 768, 1280 × 800 and iPad landscape. The message and getAnalysis().message read exactly NEW_TEXT.
//   Every load case shows the same bar and no vehicle (getAnalysis().vehicle is null). Becoming stable (a member is
//   added while the view is open) brings the hidden parts back, with the slider where it was.
// Fixture: tests/fixtures/m13/first-crossing-unstable.json (First crossing, the reference without the web members
// M8 and M9 at mid-span road joint J2, plus ties M16 and M17 so J2 is the ONLY free joint; adding M8 makes it stable).
// The rings (red, >= 4 px wide, radius >= 14 px, white halo >= 4 px wider) are checked in unstable-rings.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, loadFixture, placeMember, useTestBuild } from '../../support/game';
import { IPAD } from '../../support/touch';
import { LAPTOP, IPAD_LANDSCAPE_M13 } from '../../support/hook-m13';
import { openAt } from '../../support/m13-browser';
import { starter } from '../../support/help';
import { useDesign } from '../../support/loop';

const build = useTestBuild();

const NEW_TEXT =
  "This bridge isn't stable, so no vehicle or forces are shown. The ringed joints can move freely: join each one to another joint with a new member; triangles are strongest.";
const HIDDEN_WHEN_UNSTABLE = [
  'vehicle-position',
  'vehicle-position-label',
  'analysis-legend',
  'analysis-scale',
  'analysis-explainer',
  'analysis-mode-scaled',
  'analysis-mode-capacity',
] as const;

type DesignJson = { joints: unknown[]; members: { id: string }[] };
const unstableDesign = () => loadFixture<DesignJson>('m13/first-crossing-unstable.json');
/** The same design with the missing web member M8 (T2 to J2) added: stable. */
const stableDesign = (): DesignJson => {
  const d = unstableDesign();
  return { ...d, members: [...d.members, { id: 'M8', a: 'T2', b: 'J2', material: 'wood' } as { id: string }] };
};

/** First crossing at this size, the design loaded, Force Analysis open on this load case. */
async function open(page: Page, size: { width: number; height: number }, design: unknown, loadCase = 'vehicle') {
  await openAt(page, build.url(), size, 'first-crossing');
  await useDesign(page, design);
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', loadCase);
}

/** The warning is first, wholly inside the bar's visible box, and the bar is within its 72 px cap. */
async function expectWarningInView(page: Page, where: string) {
  const bar = byTestId(page, 'analysis-bar');
  const message = byTestId(page, 'analysis-message');
  await expect(message, `${where}: the warning is shown`).toBeVisible();
  const b = (await bar.boundingBox())!;
  const m = (await message.boundingBox())!;
  expect(b.height, `${where}: the bar within its 72 px cap`).toBeLessThanOrEqual(72.5);
  expect(await bar.evaluate((el) => el.scrollTop), `${where}: the bar isn't scrolled`).toBe(0);
  expect(m.x, `${where}: warning left edge in the bar`).toBeGreaterThanOrEqual(b.x - 1);
  expect(m.y, `${where}: warning top in the bar`).toBeGreaterThanOrEqual(b.y - 1);
  expect(m.x + m.width, `${where}: warning right edge in the bar`).toBeLessThanOrEqual(b.x + b.width + 1);
  expect(m.y + m.height, `${where}: warning bottom in the bar`).toBeLessThanOrEqual(b.y + b.height + 1);
  const text = await message.innerText();
  expect(text.replace(/\s+/g, ' ').trim(), `${where}: the whole text is there`).toBe(NEW_TEXT);
}

const SIZES = [
  ['1024 × 768', { width: 1024, height: 768 }],
  ['1280 × 800', LAPTOP],
] as const;

for (const [name, size] of SIZES) {
  test(`AC-M13-25: ${name}: the unstable warning is wholly inside the 72 px bar, without scrolling`, async ({ page }) => {
    await open(page, size, unstableDesign());
    expect((await analysis(page)).stable, 'fixture check: the design is unstable').toBe(false);
    await expectWarningInView(page, name);
  });
}

test.describe('AC-M13-25: iPad landscape', () => {
  test.use(IPAD);
  test('AC-M13-25: iPad landscape: the unstable warning is wholly inside the 72 px bar, without scrolling', async ({ page }) => {
    await open(page, IPAD_LANDSCAPE_M13, unstableDesign());
    expect((await analysis(page)).stable, 'fixture check: the design is unstable').toBe(false);
    await expectWarningInView(page, 'iPad landscape');
  });
});

test('AC-M13-25: the bar shows only the load case and the warning (first row); a stable design shows the rest', async ({ page }) => {
  // The stable design first: every part is there, so "hidden" below means something.
  await open(page, SIZES[0][1], starter(1).reference);
  expect((await analysis(page)).stable, 'fixture check: the reference is stable').toBe(true);
  for (const id of ['load-case', 'vehicle-position', 'vehicle-position-label', 'analysis-legend', 'analysis-scale', 'analysis-explainer', 'analysis-mode-scaled', 'analysis-mode-capacity']) {
    await expect(byTestId(page, id), `${id} on a stable design`).toBeVisible();
  }
  await expect(byTestId(page, 'analysis-message')).toBeHidden();

  await useDesign(page, unstableDesign());
  const a = await analysis(page);
  expect(a.stable, 'fixture check: unstable').toBe(false);
  expect(a.freeJoints, 'fixture check: J2 is the only free joint').toEqual(['J2']);
  await expect(byTestId(page, 'load-case')).toBeVisible();
  await expect(byTestId(page, 'analysis-message')).toBeVisible();
  for (const id of HIDDEN_WHEN_UNSTABLE) await expect(byTestId(page, id), `${id} is hidden`).toBeHidden();
  // The warning is on the bar's first row: it starts no lower than the load-case choice ends.
  const select = (await byTestId(page, 'load-case').boundingBox())!;
  const bar = (await byTestId(page, 'analysis-bar').boundingBox())!;
  const message = (await byTestId(page, 'analysis-message').boundingBox())!;
  expect(message.y, 'the warning starts on the first row').toBeLessThan(select.y + select.height);
  expect(message.y, 'the first row is at the top of the bar').toBeLessThan(bar.y + 20);
});

test('AC-M13-25: the wording: the message in the bar and getAnalysis().message', async ({ page }) => {
  await open(page, SIZES[0][1], unstableDesign());
  await expect(byTestId(page, 'analysis-message')).toHaveText(NEW_TEXT);
  const a = await analysis(page);
  expect(a.stable).toBe(false);
  expect(a.message).toBe(NEW_TEXT);
});

test('AC-M13-25: every load case shows the same warning bar and no vehicle', async ({ page }) => {
  await open(page, SIZES[0][1], unstableDesign(), 'self-weight');
  const options = await page.locator('[data-testid="load-case"] option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
  expect(options.length, 'fixture check: several load cases').toBeGreaterThanOrEqual(3);
  for (const loadCase of options) {
    await page.selectOption('[data-testid="load-case"]', loadCase);
    const a = await analysis(page);
    expect(a.loadCase).toBe(loadCase);
    expect(a.stable, `${loadCase}: unstable`).toBe(false);
    expect(a.message, `${loadCase}: message`).toBe(NEW_TEXT);
    expect(a.vehicle, `${loadCase}: no vehicle drawn`).toBeNull();
    await expectWarningInView(page, loadCase);
    for (const id of HIDDEN_WHEN_UNSTABLE) await expect(byTestId(page, id), `${loadCase}: ${id} is hidden`).toBeHidden();
  }
  // Pair: a stable design does draw a vehicle in the vehicle load case.
  await useDesign(page, starter(1).reference);
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  const s = await analysis(page);
  expect(s.stable).toBe(true);
  expect(s.vehicle, 'a stable design draws its vehicle').not.toBeNull();
});

test('AC-M13-25: adding the missing member brings the slider, legend, scale, explainer and toggles back, the slider where it was', async ({ page }) => {
  await open(page, SIZES[0][1], stableDesign());
  expect((await analysis(page)).stable, 'fixture check: stable with M8').toBe(true);
  await byTestId(page, 'vehicle-position').evaluate((el: HTMLInputElement) => {
    el.value = '0.3';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect((await analysis(page)).vehiclePosition).toBeCloseTo(0.3, 6);

  await useDesign(page, unstableDesign()); // M8 taken away
  expect((await analysis(page)).stable).toBe(false);
  await expect(byTestId(page, 'analysis-message')).toHaveText(NEW_TEXT);
  for (const id of HIDDEN_WHEN_UNSTABLE) await expect(byTestId(page, id), `${id} hidden while unstable`).toBeHidden();

  // Add the missing member with the view open (AC-M4-17).
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 3, y: 1.5 }, { x: 4, y: 0 });
  await expect.poll(async () => (await analysis(page)).stable).toBe(true);
  await expect(byTestId(page, 'analysis-message')).toBeHidden();
  for (const id of ['vehicle-position', 'vehicle-position-label', 'analysis-legend', 'analysis-scale', 'analysis-explainer', 'analysis-mode-scaled', 'analysis-mode-capacity']) {
    await expect(byTestId(page, id), `${id} is back`).toBeVisible();
  }
  expect((await analysis(page)).vehiclePosition, 'the slider is where it was').toBeCloseTo(0.3, 6);
  expect(Number(await byTestId(page, 'vehicle-position').inputValue())).toBeCloseTo(0.3, 6);
});
