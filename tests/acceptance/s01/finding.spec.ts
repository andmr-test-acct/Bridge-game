import { expect, test, type Locator, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { contextOf, IPAD_AIR, IPAD_VIEW, LAPTOP, LAPTOP_SMALL } from '../m20/support/toolbar';
import { FIRST, reference, saveKey, STONE } from '../m22/support/saves';
import {
  action, back, boot, cleared, confirmDelete, dialog, emptyList, INDEX, list, menu, nameBox, openRow,
  raw, reload, row, rows, saved, seed, snapshot, free, remix, source, submit, twins,
} from './ui';

const build = useTestBuild();
const idText = /\bs\d+\b/;
const rename = (p: Page, id: string) => action(row(p, id), /^rename/i).click();
const remove = (p: Page, id: string) => action(row(p, id), /^delete/i).click();

async function above(first: Locator, second: Locator) {
  await expect(first).toBeVisible();
  await expect(second).toBeVisible();
  expect(await first.evaluate((a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) &&
    a.getBoundingClientRect().bottom <= b.getBoundingClientRect().top + 1, await second.elementHandle())).toBe(true);
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-27: visible levels and accessible IDs distinguish twins within and across levels', async ({ page }) => {
  const data = seed([twins[0], { name: 'Twin', design: reference(FIRST) }, { name: 'Twin', levelId: STONE }]);
  await boot(page, build.url(), data);
  await list(page);
  for (const id of ['s1', 's2', 's3']) {
    const level = id === 's3' ? 'Stone arch' : 'First crossing';
    const item = row(page, id);
    await expect(item).toContainText('Twin', { useInnerText: true });
    await expect(item).toContainText(level, { useInnerText: true });
    await expect(item).toHaveAccessibleName(/Twin/);
    await expect(item).toHaveAccessibleName(new RegExp(level));
  }
  expect(await dialog(page).innerText()).not.toMatch(idText);
  await openRow(page, 's2');
  // Revised 2026-12-24 (the test hook adds each member's computed length; compare the saved fields; the user agreed).
  expect((await design(page)).members).toMatchObject(reference(FIRST).members);
  await menu(page);
  await list(page);
  await rename(page, 's2');
  await expect(dialog(page)).toHaveAccessibleName(/\bs2\b/);
  expect(await dialog(page).innerText()).not.toMatch(idText);
  await nameBox(page).fill('Revised');
  await submit(page).click();
  await expect(row(page, 's2')).toContainText('Revised');
  expect((await saved(page, 's2')).name).toBe('Revised');
  await remove(page, 's3');
  await expect(dialog(page)).toContainText('Stone arch');
  await expect(dialog(page)).toHaveAccessibleName(/\bs3\b/);
  await confirmDelete(page).click();
  await expect(rows(page)).toHaveCount(2);
  expect(await raw(page, 's3')).toBeNull();
  expect(await raw(page, 's1')).toBe(data[saveKey('s1')]);
  expect((await saved(page, 's2')).name).toBe('Revised');
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-27: delete confirmation shows the twin and level with its ID only in the accessible name', async ({ page }) => {
  await boot(page, build.url(), seed(twins));
  await list(page);
  await remove(page, 's2');
  await expect(dialog(page)).toHaveAccessibleName(/\bs2\b/);
  const text = await dialog(page).innerText();
  expect(text).toContain('Twin');
  expect(text).toContain('First crossing');
  expect(text).not.toMatch(idText);
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-27: unreadable and newer rows and confirmations show reasons and hide IDs', async ({ page }) => {
  await boot(page, build.url(), { [saveKey('s1')]: '{', [saveKey('s2')]: '{"version":2}' });
  await list(page);
  for (const [id, reason] of [['s1', /read/i], ['s2', /newer/i]] as const) {
    const item = row(page, id);
    await expect(item).toHaveAccessibleName(reason);
    expect(await item.innerText()).toMatch(reason);
    expect(await item.innerText()).not.toMatch(idText);
    await remove(page, id);
    await expect(dialog(page)).toHaveAccessibleName(new RegExp('\\b' + id + '\\b'));
    expect(await dialog(page).innerText()).toMatch(reason);
    expect(await dialog(page).innerText()).not.toMatch(idText);
    await back(page).click();
  }
});

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW, IPAD_AIR]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));
    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-S1-27: ${view.name} wraps literal save and saved level labels`, async ({ page }) => {
      const name = '<b>' + 'W'.repeat(33) + '</b>';
      const level = '<i>' + 'M'.repeat(60) + '</i>';
      const data = seed([{ name }]);
      const record = JSON.parse(data[saveKey('s1')]);
      record.scenario.name = level;
      data[saveKey('s1')] = JSON.stringify(record);
      await boot(page, build.url(), data);
      await list(page);
      const item = row(page, 's1');
      for (const label of [level, name]) {
        expect(await item.innerText()).toContain(label);
        await expect(item).toHaveAccessibleName(new RegExp(label));
        expect(await item.evaluate((el, text) => {
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          const box = el.getBoundingClientRect();
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const start = node.textContent!.indexOf(text);
            if (start < 0) continue;
            const range = document.createRange();
            range.setStart(node, start);
            range.setEnd(node, start + text.length);
            const lines = [...range.getClientRects()];
            return lines.length > 1 && lines.every(r => r.left >= box.left - 1 && r.right <= box.right + 1 &&
              r.top >= box.top - 1 && r.bottom <= box.bottom + 1);
          }
          return false;
        }, label)).toBe(true);
      }
    });
  });
}

const order = ['s10', 's2', 's1', 's11', 's3'];
function dated() {
  const data = seed([{ name: 'One' }, { name: 'Two' }, { name: 'Ten' }]);
  const date = (day: number) => new Date(Date.UTC(2020, 0, day)).toISOString();
  const entries = [];
  for (const [n, created, changed] of [[1, 3, 4], [2, 1, 5], [10, 2, 5]]) {
    const id = 's' + n;
    const record = JSON.parse(data[saveKey(n === 10 ? 's3' : id)]);
    Object.assign(record, { id, createdAt: date(created), updatedAt: date(changed) });
    const key = saveKey(id);
    data[key] = JSON.stringify(record);
    entries.push({ id, name: record.name, sourceLevelId: FIRST, updatedAt: record.updatedAt, chars: key.length + data[key].length });
  }
  for (const [id, status, value] of [['s3', 'newer', '{"version":2}'], ['s11', 'unreadable', '{']]) {
    data[saveKey(id)] = value;
    entries.push({ id, status, chars: saveKey(id).length + value.length });
  }
  data[INDEX] = JSON.stringify({ version: 1, nextId: 12, saves: entries });
  return data;
}

async function ordered(page: Page, expected = order) {
  await expect(rows(page)).toHaveCount(expected.length);
  for (const [i, id] of expected.entries()) {
    await expect(rows(page).nth(i)).toHaveAccessibleName(new RegExp('\\b' + id + '\\b'));
    if (i) await above(row(page, expected[i - 1]), row(page, id));
  }
  await above(dialog(page).getByText('Most recently changed first', { exact: false }), rows(page).first());
}

for (const state of ['consistent', 'failed repair', 'read-only']) {
  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-S1-28: timestamps then code-unit IDs before damaged rows on a ${state} index, including reload`, async ({ page }) => {
    const data = dated();
    if (state === 'failed repair') delete data[INDEX];
    if (state === 'read-only') data[INDEX] = '{"version":2}';
    await boot(page, build.url(), data, cleared, state === 'failed repair' ? 'index' : '');
    for (const again of [false, true]) {
      if (again) await reload(page);
      await list(page);
      if (state !== 'consistent') await expect(dialog(page)).toContainText(state === 'failed repair' ? /could not save the list/i : /read.only/i);
      expect(await snapshot(page)).toEqual(data);
      await ordered(page);
    }
  });
}

for (const change of ['rename', 'index failure', 'bridge', 'vehicle']) {
  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-S1-28: ${change} moves the saved record to the top on refresh and reload`, async ({ page }) => {
    const data = dated();
    await boot(page, build.url(), data, cleared, change === 'index failure' ? 'index' : '');
    await list(page);
    if (change === 'rename' || change === 'index failure') {
      await rename(page, 's1');
      await nameBox(page).fill('Latest');
      await submit(page).click();
      await expect(row(page, 's1')).toContainText('Latest');
      if (change === 'index failure') await expect(dialog(page)).toContainText(/could not save the list/i);
    } else {
      await openRow(page, 's1');
      if (change === 'bridge') await byTestId(page, 'lay-road').click();
      else await byTestId(page, 'vehicle-picker').selectOption('truck');
      await menu(page);
      await list(page);
    }
    const record = await saved(page);
    if (change === 'bridge') expect(record.design.members.length).toBeGreaterThan(0);
    else if (change === 'vehicle') expect(record.rules.vehicle).toBe('truck');
    else expect(record.name).toBe('Latest');
    expect(Date.parse(record.updatedAt)).toBeGreaterThan(Date.parse(JSON.parse(data[saveKey('s2')]).updatedAt));
    const moved = ['s1', 's10', 's2', 's11', 's3'];
    await ordered(page, moved);
    await reload(page);
    await list(page);
    await ordered(page, moved);
  });
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-28: opening, cancelling and a refused save leave the order alone', async ({ page }) => {
  const data = dated();
  await boot(page, build.url(), data, cleared, 'write');
  await list(page);
  await openRow(page, 's1');
  await menu(page);
  await list(page);
  await ordered(page);
  await rename(page, 's1');
  await nameBox(page).fill('Discard');
  await back(page).click();
  await ordered(page);
  await rename(page, 's1');
  await nameBox(page).fill('Refused');
  await submit(page).click();
  await expect(dialog(page)).toContainText(/blocked|full/i);
  await back(page).click();
  await ordered(page);
  // Revised 2026-12-26 (S6: opening a saved bridge records it for Carry on, in one new key; the user agreed)
  const { 'bridge-game.sandbox.last': _last, ...kept } = await snapshot(page);
  expect(kept).toEqual(data);
});

const heading = (page: Page, name: string) => dialog(page).getByRole('heading', { name, exact: true });
// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-30: Remix a level precedes a long list visually, in reading order and by Tab', async ({ page }) => {
  await boot(page, build.url(), seed(Array.from({ length: 100 }, () => ({}))), cleared);
  await list(page);
  const make = remix(page);
  // Revised 2026-12-26 (S6: Remix a level sits beside the "Your bridges" heading, after the two doors; the user agreed)
  const yours = heading(page, 'My bridges'); // M34 revision
  await expect(rows(page)).toHaveCount(100);
  await expect(yours).toBeVisible();
  expect(await yours.evaluate((a, b) => !!(a.compareDocumentPosition(b!) & Node.DOCUMENT_POSITION_FOLLOWING),
    await make.elementHandle())).toBe(true);
  await above(make, rows(page).first());
  await above(yours, rows(page).first());
  await back(page).focus();
  await page.keyboard.press('Tab');
  await expect(free(page)).toBeFocused();
  await page.keyboard.press('Tab');
  // Revised 2026-12-29 (M27 slice B): the other five places follow Ravine; there is no Destroy it door.
  for (const site of ['river', 'soft', 'gorge', 'wide', 'high']) {
    await expect(page.getByTestId(`sandbox-site-${site}`)).toBeFocused();
    await page.keyboard.press('Tab');
  }
  await expect(make).toBeFocused();
  await make.click();
  await above(source(page), source(page, 'Soft ground'));
  await source(page).focus();
  await page.keyboard.press('Tab');
  await expect(source(page, 'Soft ground')).toBeFocused();
  await back(page).click();
  await expect(make).toBeFocused();
  // Revised 2026-12-26 (S6: the rows follow Remix a level, each row's buttons in the order they show; the user agreed)
  await page.keyboard.press('Tab');
  expect(await rows(page).first().evaluate(e => e.contains(document.activeElement))).toBe(true);
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
// Revised 2026-12-26 (S6: "Your remixes" is now "Your bridges"; the empty list shows the starter row's line; the user agreed)
test('AC-S1-30: empty messages belong to Remix a level and Your bridges', async ({ page }) => {
  await boot(page, build.url());
  await list(page);
  const earn = dialog(page).getByText(/earn a star|no levels|win a star/i);
  const yours = heading(page, 'My bridges'); // M34 revision
  await expect(remix(page)).toBeDisabled();
  await expect(remix(page)).toHaveAccessibleDescription(/earn a star/i);
  await above(earn, dialog(page).getByText(emptyList));
  await above(yours, dialog(page).getByText(emptyList));
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-30: read-only list still identifies and opens saves without offering creation', async ({ page }) => {
  const data = { ...seed(twins), [INDEX]: '{"version":2}' };
  await boot(page, build.url(), data, cleared);
  await list(page);
  await expect(remix(page)).toBeVisible();
  await expect(remix(page)).toBeDisabled();
  // Revised 2026-12-26 (S6: "Your remixes" is now "Your bridges"; the user agreed)
  await above(heading(page, 'My bridges'), rows(page).first()); // M34 revision
  await openRow(page, 's2');
  expect(await snapshot(page)).toEqual(data);
});
