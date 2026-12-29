import { expect, test } from '@playwright/test';
import { byTestId, design, level, useTestBuild } from '../../support/game';
import { ONE_PIECE, PROFILES, profile } from '../../support/hook-m20';
import { runTest, screen, useDesign } from '../../support/loop';
import { reference as bundled } from '../m20/support/test-run';
import { EMPTY, FIRST, reference, STONE } from '../m22/support/saves';
import { action, back, boot, choice, cleared, dialog, emptyList, entry, remix, form, inBuild, list, menu, nameBox, row, rows, saved, seed, snapshot, source, submit, twins } from './ui';
import { pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)

const build = useTestBuild();
test.describe.configure({ timeout: 20_000 });

for (const state of ['fresh', 'main4', 'all31Helped2'] as const) {
  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  // Revised 2026-12-29 (M26 adds Discover before Sandbox; the user agreed)
  test(`AC-S1-14: ${state} keeps its primary action and destinations, with Sandbox last`, async ({ page }) => {
    await boot(page, build.url(), seed([{}]), PROFILES[state]);
    await list(page);
    await expect(row(page, 's1')).toContainText('My bridge');
    await expect(dialog(page)).toContainText(/(?:won.t|doesn.t|never|without|no change).*campaign|campaign.*(?:safe|unchanged|alone|won.t)/i);
    if (state !== 'fresh') {
      await remix(page).click();
      await expect(source(page)).toBeEnabled();
      await back(page).click();
      await expect(remix(page)).toBeFocused();
    }
    await back(page).click();
    await expect(entry(page)).toBeFocused();
    const buttons = byTestId(page, 'main-menu').getByRole('button');
    const returning = state === 'main4';
    await expect(buttons).toHaveText([...(returning ? [/Continue/] : []), /Build/, /Discover/, /Create/, /Survive/]); // Revised 2026-12-29 (M27 slice B)
    await expect(buttons.first()).toHaveClass(/\bprimary\b/);
    await expect(byTestId(page, 'menu-sandbox'), 'it says spending is unlimited').toContainText('No budget, no limits'); // Revised 2026-12-29 (M27 slice B): said on the Create sign
    await list(page);
    await pressBuildIt(page); // Revised 2026-12-29 (S14): by way of the chooser
    expect((await level(page)).id).toBe('sandbox');
    await menu(page);
    await byTestId(page, 'menu-play').click();
    expect(await screen(page)).toBe('levels');
    await byTestId(page, 'level-select-back').click();
    if (returning) {
      await byTestId(page, 'menu-continue').click();
      expect((await level(page)).id).toBe('river-crossing');
    }
  });
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-14: no stars explains help and empty saves', async ({ page }) => {
  await boot(page, build.url());
  await list(page);
  await expect(dialog(page)).toContainText(emptyList);
  await expect(dialog(page)).toContainText(/star/i);
  await expect(dialog(page)).toContainText(/help|assist/i);
  await back(page).click();
  await expect(entry(page)).toBeFocused();
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-14: reopening refreshes both a new save and a newly cleared level', async ({ page }) => {
  await boot(page, build.url(), seed(), PROFILES.main4);
  await list(page);
  await remix(page).click();
  await expect(source(page, 'River crossing')).toHaveCount(0);
  await back(page).click();
  await form(page);
  await submit(page).click();
  await inBuild(page, 's1');
  await menu(page);
  await byTestId(page, 'menu-continue').click();
  await useDesign(page, bundled('river-crossing'));
  expect((await runTest(page)).passed).toBe(true);
  await byTestId(page, 'result-levels').click();
  await byTestId(page, 'level-select-back').click();
  await list(page);
  await remix(page).click();
  await expect(source(page, 'River crossing')).toBeEnabled();
  await back(page).click();
  await expect(row(page, 's1')).toContainText('Twin');
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-14: only cleared levels, including assisted stars, by collection and original number', async ({ page }) => {
  await boot(page, build.url(), seed(), profile({ [FIRST]: [1, 1], 'soft-ground': [0, 1], [STONE]: [1, 1], stray: [2, 2] }));
  await list(page);
  await remix(page).click();
  const panel = dialog(page);
  await expect(panel).toContainText(/First bridges.*1\D+First crossing.*4\D+Soft ground.*Bridges of the world.*1\D+Stone arch/s);
  await expect(panel.getByRole('button').filter({ hasNotText: /back|cancel|close/i })).toHaveCount(3);
  await expect(panel).not.toContainText(/stray|Wider gap/i);
});

for (const key of ['Escape', 'Browser Back', 'Back']) {
  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-S1-14: ${key} dismisses one layer, restores focus and cancels changes`, async ({ page }) => {
    await boot(page, build.url(), seed(twins), cleared);
    const before = await snapshot(page);
    const dismiss = async () => {
      if (key === 'Escape') await page.keyboard.press(key);
      else if (key === 'Browser Back') await page.goBack();
      else await back(page).click();
    };
    await list(page);
    await form(page);
    await dismiss();
    await expect(source(page)).toBeFocused();
    await dismiss();
    await expect(remix(page)).toBeFocused();
    const del = action(row(page, 's2'), /^delete/i);
    await del.click();
    await dismiss();
    await expect(del).toBeFocused();
    await dismiss();
    await expect(entry(page)).toBeFocused();
    expect(await snapshot(page)).toEqual(before);
  });
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-15: explain starts, drop Best on changing to a level without usable saved designs', async ({ page }) => {
  await boot(page, build.url(), seed(), cleared);
  await list(page);
  await form(page, 'Best');
  await expect(dialog(page)).toContainText('First crossing');
  await expect(dialog(page).getByRole('radio')).toHaveCount(4);
  for (const label of ['Empty', 'Road', 'Best', 'Last']) {
    const radio = choice(page, label);
    await expect(radio).toBeEnabled();
    const explanation = (await radio.ariaSnapshot()).replace(label, '');
    const described = await radio.evaluate(e => (e.getAttribute('aria-describedby') ?? '').split(' ')
      .map(id => document.getElementById(id)?.innerText).join(' '));
    expect(described || explanation.replace(/radio|checked/g, '')).toMatch(/\w+\s+\w+/);
  }
  await back(page).click();
  await source(page, 'Soft ground').click();
  await expect(dialog(page)).toContainText('Soft ground');
  for (const label of ['Best', 'Last']) {
    await expect(choice(page, label)).toBeDisabled();
    await expect(choice(page, label)).not.toBeChecked();
    await expect(dialog(page)).toContainText(new RegExp('no .*' + label + '|' + label + '.*(?:unavailable|none|missing|not available)', 'i'));
  }
  await expect(choice(page, 'Road')).toBeEnabled();
});

function deck(xs: number[]) {
  const joints = xs.map((x, i) => ({ id: 'J' + (i + 1), x, y: 0 }));
  const ids = ['A1', ...joints.map(j => j.id), 'A2'];
  return { schemaVersion: 1, joints, members: ids.slice(1).map((b, i) => ({ id: 'M' + (i + 1), a: ids[i], b, material: 'road' })) };
}

for (const [start, expected, from] of [
  ['Empty', EMPTY, FIRST], ['Road', deck([2, 4, 6]), FIRST], ['Best', reference(FIRST), FIRST],
  ['Last', ONE_PIECE, FIRST], ['Road', deck([2, 4, 6, 8, 10]), STONE],
] as const) {
  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-S1-15: ${start} on ${from} creates and opens exactly the chosen bridge`, async ({ page }) => {
    await boot(page, build.url(), seed(), from === FIRST ? cleared : PROFILES.all31);
    await list(page);
    const name = start === 'Empty' ? 'A' : start === 'Best' ? 'i'.repeat(40) : '<b>My bridge</b>';
    await form(page, start, '  ' + name + '  ', from === FIRST ? 'First crossing' : 'Stone arch');
    await submit(page).click();
    await inBuild(page, 's1');
    await expect(byTestId(page, 'level-title')).toHaveText(name);
    const save = await saved(page);
    expect(save).toMatchObject({ name, start: start.toLowerCase(), source: { levelId: from } });
    expect(save.design).toEqual(expected);
    expect(await design(page)).toMatchObject({ joints: expected.joints, members: expected.members });
    await menu(page);
    await list(page);
    await expect(rows(page)).toHaveCount(1);
    await expect(row(page, 's1')).toContainText(name);
  });
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-S1-15: labelled field accepts shortcuts as text and keeps the choice through invalid names', async ({ page }) => {
  await boot(page, build.url(), seed(), cleared);
  await list(page);
  await form(page, 'Last', '');
  const input = nameBox(page);
  expect(await input.evaluate(e => [...((e as HTMLInputElement).labels ?? [])]
    .some(label => label.checkVisibility() && /name/i.test(label.innerText)))).toBe(true);
  await input.pressSequentially('t z r g ');
  await expect(input).toHaveValue('t z r g ');
  const before = await snapshot(page);
  for (const bad of ['   ', 'W'.repeat(41)]) {
    await input.fill(bad);
    if (await submit(page).isEnabled()) await submit(page).click();
    await expect(dialog(page)).toContainText(/1 to 40|enter a name|too long|blank|at most 40/i);
    await expect(input).toHaveValue(bad);
    await expect(choice(page, 'Last')).toBeChecked();
    expect(await snapshot(page)).toEqual(before);
  }
  await input.fill('Retry');
  await submit(page).click();
  expect(await saved(page)).toMatchObject({ name: 'Retry', start: 'last' });
});
