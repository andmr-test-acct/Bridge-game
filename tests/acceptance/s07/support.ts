// S7a browser helpers. Contract (docs/acceptance/S7a-save-a-copy.md, "Conventions"):
//   data-testid (src/ui/sandbox/destroy.ts):
//     destroy-save-copy        Save a copy: in the top bar (inside destroy-top), and in Edit's bar beside Back to Destroy it
//                              (the same control moves, as destroy-back does). Not shown for one of your bridges.
//     destroy-copy-form        the name form, a native <dialog> with role=dialog (or inside one)
//     destroy-copy-name, destroy-copy-save, destroy-copy-cancel, destroy-copy-error   its parts
//     destroy-leave            the leave question, a native <dialog> with role=alertdialog, named "Leave your changes?"
//     destroy-leave-stay, destroy-leave-go, destroy-leave-save   Stay, Leave, Save a copy
//   The 100-saves message replaces the form inside destroy-copy-form, with one button, OK.
//   hook: getDestroyState() gains edited (tests/support/hook-s07.ts).
//   It also reads S4's destroy-… IDs and S1's and S6's Sandbox screen.
import { expect, type Locator, type Page } from '@playwright/test';
import type { Design } from '../../../src/core/design';
import { SandboxStore, type SandboxStorage } from '../../../src/sandbox/store';
import { STARTER } from '../../../src/sandbox/starter';
import { design, placeMember } from '../../support/game';
import { screen } from '../../support/loop';
import { d, enter, open, press, state, step } from '../s04/room';

export { d, enter, open, press, state, step, design };
export const PREFIX = 'bridge-game.sandbox.';
export const saveCopyButton = (p: Page) => d(p, 'save-copy');
export const form = (p: Page) => d(p, 'copy-form');
export const nameField = (p: Page) => d(p, 'copy-name');
export const question = (p: Page) => d(p, 'leave');

/** The on-screen bridge as a save holds it: the hook's getDesign also reports `origin` and each piece's `length`, which saves don't. */
export async function onScreen(p: Page) {
  const { joints, members } = await design(p);
  return { joints, members: members.map(({ id, a, b, material }) => ({ id, a, b, material })) };
}

/** Click only once the control is there, so a missing one fails on an assertion, not a timeout. */
export async function click(l: Locator) {
  await expect(l).toBeVisible();
  await l.click();
}

/** The starter with its wooden pieces in steel: it holds an Extreme earthquake with the car on it, so its card offers the starter. */
export const STRONG: Design = {
  ...STARTER.design,
  members: STARTER.design.members.map((m) => (m.material === 'wood' ? { ...m, material: 'steel' } : m)),
};

export interface Seed {
  name: string;
  design?: Design;
  vehicle?: 'car' | 'truck' | 'heavy-truck';
}

/** Saves of the starter's site, made with the real S1 store, each a minute newer than the one before (s1, s2, …). */
export function sandboxSaves(specs: Seed[]): Record<string, string> {
  const data = new Map<string, string>();
  const storage: SandboxStorage = {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
    get length() { return data.size; },
    key: (i) => [...data.keys()][i] ?? null,
  };
  let minute = 0;
  const store = new SandboxStore(storage, () => new Date(Date.UTC(2026, 11, 1, 12, minute++)));
  for (const { name, design: saved = STARTER.design, vehicle } of specs) {
    const made = store.create({ level: STARTER.level, packId: STARTER.packId, name, start: 'empty', design: saved });
    if (!made.ok) throw new Error(`fixture: the save was not created: ${made.reason}`);
    if (vehicle) {
      const edit = store.edit(made.id, saved, vehicle);
      if (!edit.ok) throw new Error(`fixture: ${edit.reason}`);
    }
  }
  return Object.fromEntries(data);
}

/** The stored saves, oldest ID first. */
export const stored = (p: Page) =>
  p.evaluate((prefix) =>
    Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix))
      .sort((a, b) => Number(a.slice(prefix.length + 1)) - Number(b.slice(prefix.length + 1)))
      .map((k) => JSON.parse(localStorage.getItem(k)!) as { id: string; name: string; start: string; design: Design; rules: { vehicle?: string } }),
  PREFIX + 'save.');

export const openEdit = async (p: Page) => {
  await press(p, 'edit');
  await expect(d(p, 'done-edit')).toBeVisible();
};

/** In Edit: one more steel piece, a brace in the first bay. */
export async function addPiece(p: Page, from = { x: 0, y: 0 }, to = { x: 1, y: -1 }) {
  const before = (await design(p)).members.length;
  await p.getByTestId('material-steel').click();
  await placeMember(p, from, to);
  expect((await design(p)).members.length, 'fixture check: the piece was added').toBe(before + 1);
}

/** Edit the starter and come back to Destroy it: 25 pieces. */
export async function editStarter(p: Page) {
  await openEdit(p);
  await addPiece(p);
  await press(p, 'done-edit');
  await expect(d(p, 'dock')).toBeVisible();
  expect((await state(p))?.tally.pieces, 'fixture check: the starter is edited').toBe(25);
}

/** Destroy it on the starter, with your change. */
export async function openEdited(p: Page, url: string, data: Record<string, string> = {}) {
  await open(p, url, data);
  await editStarter(p);
}

export async function openForm(p: Page) {
  await click(saveCopyButton(p));
  await expect(form(p)).toBeVisible();
}

/** Save a copy, with the ready name unless one is given. */
export async function saveCopy(p: Page, name?: string) {
  await openForm(p);
  if (name !== undefined) await nameField(p).fill(name);
  await click(d(p, 'copy-save'));
  await expect(form(p)).toBeHidden();
}

/** You've left for the Sandbox screen: its door has the focus, as S4 does, and Destroy it is gone. */
export async function atDoor(p: Page) {
  await expect.poll(() => screen(p)).toBe('sandbox');
  await expect(enter(p)).toBeFocused();
  await expect(p.getByTestId('destroy-room')).toBeHidden();
}

export async function atMenu(p: Page) {
  await expect(p.getByTestId('main-menu')).toBeVisible();
  await expect(p.getByTestId('destroy-room')).toBeHidden();
}

/** Back into Destroy it from the Sandbox screen: the starter, as built. */
export async function reopenAsBuilt(p: Page) {
  await enter(p).click();
  await expect(d(p, 'room')).toBeVisible();
  expect((await state(p))?.tally.pieces).toBe(24);
}

export async function noHistory(p: Page) {
  // AC-S2-05's init script: a browser that ignores history.
  await p.addInitScript(() => {
    history.pushState = () => {};
    history.back = () => {};
  });
}

/** Pause the clock, so a slow machine can't use up a card's press guard. */
export async function freeze(p: Page) {
  await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 1000));
}

/** Shake at the chosen strength through to the end card. */
export async function toCard(p: Page) {
  await press(p, 'shake');
  await step(p, 2200);
  if ((await state(p))?.replaying) {
    await p.clock.runFor(850);
    await press(p, 'skip');
  }
  await expect(d(p, 'card')).toBeVisible();
  await p.clock.runFor(550);
}
