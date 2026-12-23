// M20a acceptance: the guide still points at the right buttons, and its outlines are whole (AC-M20-25). That the card covers no control and
// no mark is AC-M19-21's test (m19/guide-fit.spec.ts), which runs on the new toolbar too. Contract: m19/support/guide.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { expectOutlined, mouseHand, openFirstCrossing, panel, test_, touchHand, type Hand } from '../m19/support/guide';
import { controlBoxes, contextOf, IPAD_VIEW, LAPTOP, meet, type View } from './support/toolbar';

const build = useTestBuild();

/** The outline reaches this far beyond the button, and all of it is inside the bar, which hides anything outside itself. */
async function expectWholeOutline(page: Page, id: string) {
  const at = await byTestId(page, id).evaluate((e) => {
    const s = getComputedStyle(e);
    const reach = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset);
    const r = e.getBoundingClientRect();
    const bar = e.closest('.top-bar')!;
    const b = bar.getBoundingClientRect();
    return { style: s.outlineStyle, reach, spare: [r.top - reach - b.top, b.bottom - parseFloat(getComputedStyle(bar).borderBottomWidth) - r.bottom - reach, r.left - reach, innerWidth - r.right - reach] };
  });
  expect(at.style, `${id}: outlined`).not.toBe('none');
  expect(at.reach, `${id}: the outline`).toBeGreaterThanOrEqual(3);
  for (const [i, side] of ['top', 'bottom', 'left', 'right'].entries()) expect(at.spare[i], `${id}: the outline’s ${side} is cut off`).toBeGreaterThanOrEqual(-0.1);
}

async function walk(page: Page, view: View, hand: Hand) {
  const seen = new Set<string>();
  const at = async (words: string, ids: string[]) => {
    await expect(panel(page)).toContainText(words);
    await expectOutlined(page, ids);
    for (const id of ids) {
      await expectWholeOutline(page, id);
      seen.add(id);
    }
    const card = (await panel(page).boundingBox())!;
    for (const [id, b] of Object.entries(await controlBoxes(page))) expect(meet(card, b), `the card covers ${id}`).toBe(false);
  };
  const fixture = (name: string) => useDesign(page, loadFixture(`m19/${name}.json`));

  await at('Press Lay road', ['lay-road']);
  await hand.press('lay-road');
  await at('Press Test', ['test-start']);
  expect(await test_(page, hand), 'fixture check: a bare road fails').toBe(false);
  await hand.press('result-back');
  await at('Press Wood', ['material-wood']);
  await hand.press('tool-select');
  await at('Press Build', ['tool-build']);
  await hand.press('tool-build');
  await hand.press('material-wood');
  if (view.touch) {
    await hand.at({ x: 0, y: 0 });
    await at('Cancel', ['cancel-placement']);
    await hand.press('cancel-placement');
  }
  await fixture('joined-1.5m');
  await at('Force Analysis', ['analysis-toggle', 'test-start']);
  return seen;
}

test.describe(LAPTOP.name, () => {
  test.use(contextOf(LAPTOP));
  test('AC-M20-25: laptop: in each step the button the card names is outlined, and the whole outline shows', async ({ page }) => {
    await openFirstCrossing(page, build.url(), LAPTOP.size);
    const seen = await walk(page, LAPTOP, mouseHand(page));
    expect([...seen].sort(), 'fixture check: every button but Select, which the next test reaches').toEqual(['analysis-toggle', 'lay-road', 'material-wood', 'test-start', 'tool-build']);
  });

  test('AC-M20-25: laptop: Select, when two tops are too far apart', async ({ page }) => {
    await openFirstCrossing(page, build.url(), LAPTOP.size);
    const d = structuredClone(loadFixture<{ joints: { id: string; x: number; y: number }[] }>('m19/loose-tops.json'));
    const tops = d.joints.filter((j) => j.y > 0).sort((a, b) => a.x - b.x);
    expect(tops.length, 'fixture check: tops').toBeGreaterThan(1);
    tops[0].x -= 0.5;
    await useDesign(page, d);
    await expect(panel(page)).toContainText('Press Select');
    await expectOutlined(page, ['tool-select']);
    await expectWholeOutline(page, 'tool-select');
  });
});

test.describe(IPAD_VIEW.name, () => {
  test.use(contextOf(IPAD_VIEW));
  test('AC-M20-25: iPad: the same by touch, with Cancel', async ({ page }) => {
    await openFirstCrossing(page, build.url(), IPAD_VIEW.size);
    const seen = await walk(page, IPAD_VIEW, await touchHand(page));
    expect([...seen]).toContain('cancel-placement');
  });
});
