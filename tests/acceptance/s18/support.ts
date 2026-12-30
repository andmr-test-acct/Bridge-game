import { expect, type Page } from '@playwright/test';
import { placeMember } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles } from '../../support/hook-m14b';
import { card, d, forces, press, state, why } from '../s04/room';

export const LABEL = 'Without the disaster';
export const NAME = 'Estimate, without the disaster.';
export const source = (p: Page) => p.getByTestId('forces-source');
export const toggle = (p: Page) => p.getByTestId('analysis-toggle').click();
export const close = (p: Page) => p.getByTestId('forces-close').click();
export const view = (p: Page, v: 'hard' | 'pull' | 'all') => p.getByTestId('forces-' + v).click();
export const rain = (p: Page) => p.getByTestId('celebration');

export async function estimate(p: Page) {
  await expect(source(p)).toHaveText(LABEL);
  await expect(source(p)).toHaveAccessibleName(NAME);
  expect((await forces(p))?.source).toBe('estimate');
}

export async function moment(p: Page, piece = 'M5') {
  await expect(source(p)).toHaveText('Disaster moment');
  expect(await forces(p)).toMatchObject({ source: 'disaster', picked: { id: piece, kind: 'member' } });
}

/** A card button, past the card's 0.5 s guard. */
export async function onCard(p: Page, id: string) {
  await p.clock.runFor(550);
  await press(p, id);
}

/** Back to Destroy it from Edit. */
export async function done(p: Page) {
  await press(p, 'done-edit');
  await p.clock.runFor(100);
}

/** The starter falls at Severe; then See it. */
export async function seen(p: Page) {
  await why(p);
  await press(p, 'see-it');
  await moment(p);
}

export async function addPiece(p: Page) {
  await p.getByTestId('tool-build').click();
  await p.getByTestId('material-steel').click();
  await placeMember(p, { x: 0, y: -2 }, { x: 2, y: 0 });
}

/** The card, the run behind it and the picture, to compare before and after a visit to Edit. */
export async function snapshot(p: Page) {
  await p.clock.runFor(100);
  await expect(d(p, 'card')).toBeVisible();
  const s = (await state(p))!;
  return {
    text: await d(p, 'card').innerText(),
    name: await d(p, 'card').getAttribute('aria-label'),
    run: { frame: s.frame, ending: s.ending, tally: s.tally, strength: s.strength },
    pieces: (await drawnStructure(p)).members.map((m) => ({ id: m.id, fill: m.fill })),
    vehicles: (await drawnVehicles(p)).map((v) => ({ type: v.type, at: v.wheels.map((w) => [Math.round(w.contact.x), Math.round(w.contact.y)]) })),
  };
}

export async function fell(p: Page) {
  await card(p);
  expect((await state(p))!.ending, 'fixture check: the starter falls at Severe').toBe('fell');
}

export async function whole(p: Page) {
  await p.clock.runFor(100);
  await expect(d(p, 'card')).toBeHidden();
  await expect(d(p, 'dock')).toBeVisible();
  const s = (await state(p))!;
  expect(s).toMatchObject({ phase: 'ready', ending: null, firstBreak: null });
  expect(s.frame).toBeLessThanOrEqual(8);
}
