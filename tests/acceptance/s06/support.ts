// S6 browser helpers. Contract (docs/acceptance/S6-landing.md, "Conventions"):
//   data-testid: sandbox-free (the Build it door), sandbox-destroy (the Destroy it door), sandbox-carry-on, sandbox-remix,
//     sandbox-bridges (the scrolling list), sandbox-starter (the starter row's "Open a copy"), sandbox-row-picture (a <canvas>
//     in each readable row, the starter row and Carry on)
//   rows: role=group, data-save-id and the save ID in the accessible name; the starter row is a group named "Starter bridge…"
//   storage: bridge-game.sandbox.last
//   hook: getSandboxPictures(): { drawn: string[]; ms: number[]; maxPerFrame: number }  (save IDs and "starter", in order)
// It also reads S4's getDestroyState() and destroy-… test IDs.
import { expect, type Locator, type Page } from '@playwright/test';
import { SandboxStore, type SandboxStorage } from '../../../src/sandbox/store';
import { loadLevel } from '../../../src/core/level-schema';
import { design as levelDesign, useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import { openMyBridges, openReadyMade } from '../../support/my-bridges';
import { REPO_ROOT } from '../../support/repo';
import { EMPTY, FIRST, reference, saveKey, STONE, type PlainDesign } from '../m22/support/saves';
import { action, entry, row } from '../s01/ui';
import fs from 'node:fs';
import path from 'node:path';

export { EMPTY, FIRST, reference, saveKey, STONE, useTestBuild, levelDesign };
export const KEY = 'bridge-game.sandbox.last';
export const LONG = 'Abcdefghijklmnopqrstuvwxyzabcdefghijklmn';

export const carry = (p: Page) => p.getByTestId('sandbox-carry-on');
// Revised 2026-12-29 (M27 slice B): Create has no doors. Build it's counterpart is today's site button, and Destroy it is reached
// by the starter row's Open a copy, which opens the same starter. Both work before and after.
export const buildDoor = (p: Page) => p.getByTestId('sandbox-free').or(p.getByTestId('sandbox-site-sandbox')).first();
export const destroyDoor = (p: Page) => p.getByTestId('sandbox-destroy').or(p.getByTestId('sandbox-starter')).first();
export const remixButton = (p: Page) => p.getByTestId('sandbox-remix');
export const bridges = (p: Page) => p.getByTestId('sandbox-bridges');
export const openACopy = (p: Page) => p.getByTestId('sandbox-starter');
export const starterRow = (p: Page) => p.getByRole('group', { name: /^Starter bridge/ });
export const openOf = (p: Page, id: string) => action(row(p, id), /^open\b/i);
export const picture = (parent: Locator) => parent.getByTestId('sandbox-row-picture');
export const yourBridges = (p: Page) => p.getByRole('heading', { level: 2, name: 'My bridges', exact: true }); // M34 revision
export const heading = (p: Page) => p.getByRole('heading', { level: 1, name: /^(Sandbox|Where do you want to build\?)$/ }); // Revised 2026-12-29 (M27 slice B)
export const backButton = (p: Page) => p.getByRole('button', { name: /^Back\b/ }).filter({ visible: true }).first();

export interface SaveSeed {
  name: string;
  levelId?: string;
  design?: PlainDesign;
  vehicle?: 'car' | 'truck';
}

const FILES: Record<string, string> = { [FIRST]: 'src/levels/l01.json', [STONE]: 'src/levels/world/stone-arch.json' };

/** Saves made with the real S1 store, each a minute newer than the one before, so the last one listed is the first row. */
export function seedSaves(specs: SaveSeed[] = []): Record<string, string> {
  const data = new Map<string, string>();
  const storage: SandboxStorage = {
    getItem: k => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: k => void data.delete(k),
    get length() { return data.size; },
    key: i => [...data.keys()][i] ?? null,
  };
  let minute = 0;
  const store = new SandboxStore(storage, () => new Date(Date.UTC(2026, 11, 1, 12, minute++)));
  for (const { name, levelId = FIRST, design = EMPTY, vehicle } of specs) {
    const level = loadLevel(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, FILES[levelId]), 'utf8')));
    const made = store.create({ level, packId: level.pack ?? 'main', name, start: 'empty', design: design as never });
    if (!made.ok) throw new Error(`fixture: the save was not created: ${made.reason}`);
    if (vehicle) {
      const edited = store.edit(made.id, design as never, vehicle);
      if (!edited.ok) throw new Error(`fixture: ${edited.reason}`);
    }
  }
  return Object.fromEntries(data);
}

export const record = (saveId: string, mode: 'build' | 'destroy') => JSON.stringify({ version: 1, kind: 'save', saveId, mode });
export const lastRecord = (p: Page) => p.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);

interface Hook {
  getDestroyState(): {
    bridge: { kind: string; saveId: string | null; name: string };
    phase: string; strength: string; traffic: boolean; frame: number;
  } | null;
  getSandboxPictures(): { drawn: string[]; ms: number[]; maxPerFrame: number };
}
export const destroyState = (p: Page) => p.evaluate(() => (window.__bridgeTest as unknown as Hook).getDestroyState());
export async function pictures(p: Page) {
  expect(await p.evaluate(() => 'getSandboxPictures' in window.__bridgeTest!), 'the test hook offers getSandboxPictures() (S6)').toBe(true);
  return p.evaluate(() => (window.__bridgeTest as unknown as Hook).getSandboxPictures());
}

export async function atSandbox(p: Page) {
  await expect.poll(() => screen(p)).toBe('sandbox');
}

/** In Destroy it: choose a saved bridge (or the starter) on S4's shelf. */
export async function choose(p: Page, name: string, readyMade = false) {
  await p.getByTestId('destroy-bridge').click();
  // Revised 2027-01-01 (the user agreed)
  if (readyMade) await openReadyMade(p);
  else await openMyBridges(p);
  await p.getByTestId('destroy-shelf').getByRole('button', { name: new RegExp(name) }).click();
  await expect(p.getByTestId('destroy-bridge')).toContainText(name);
}

export async function destroyFrom(p: Page, name: string) {
  await destroyDoor(p).click();
  await expect.poll(() => screen(p)).toBe('destroy');
  await choose(p, name);
}

export async function destroyBack(p: Page) {
  await p.getByTestId('destroy-back').click();
  await atSandbox(p);
}

export async function toMenu(p: Page) {
  await p.getByTestId(((await screen(p)) as string) === 'destroy' ? 'destroy-menu' : 'levels-button').click();
  await expect(p.getByTestId('main-menu')).toBeVisible();
}

export async function reEnter(p: Page) {
  await toMenu(p);
  await entry(p).click();
  await atSandbox(p);
}

/** Click, or tap, only once the control is there, so a missing one fails on an assertion, not a timeout. */
export async function click(l: Locator) {
  await expect(l).toBeVisible();
  await l.click();
}

export async function tap(l: Locator) {
  await expect(l).toBeVisible();
  await l.tap();
}

export async function box(l: Locator) {
  await expect(l).toBeVisible();
  return (await l.boundingBox())!;
}

export async function expectFocusInRow(p: Page, id: string) {
  await expect.poll(() => row(p, id).evaluate(e => e.contains(document.activeElement)), { message: `focus is in row ${id}` }).toBe(true);
}
