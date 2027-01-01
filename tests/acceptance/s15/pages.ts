// New IDs: sandbox-ready-humps, sandbox-ready-low, sandbox-ready-legs, sandbox-ready-towers.
// getDestroyState().bridge.ready is the ready-made ID, including "starter".
import { expect, type Page } from '@playwright/test';
import { level } from '../../support/game';
import { GROUP_HEADINGS, openReadyMade } from '../../support/my-bridges';
import { boot, cleared, entry } from '../s01/ui';
import { d, enter, press, state } from '../s04/room';
import { click, onScreen } from '../s07/support';
import type { Bridge } from './table';

export const button = (p: Page, b: Bridge) => p.getByTestId(b.id === 'starter' ? 'sandbox-starter' : 'sandbox-ready-' + b.id);
// Revised 2027-01-01 (M37; the user agreed): the group headings aren't bridges; saved ones are inside My bridges.
export const shelf = (p: Page) => d(p, 'shelf').getByRole('button').and(p.locator(`:not(${GROUP_HEADINGS})`)).filter({ hasNotText: /^Cancel$/ });
export const label = (b: Bridge) => b.id === 'starter' ? b.name : b.name + ' · ' + b.site.name;

export async function start(p: Page, url: string, data = {}, fault: 'read' | 'unavailable' | '' = '') {
  await boot(p, url, data, cleared, fault);
  await click(entry(p));
  await expect(enter(p)).toBeVisible();
}

export async function offer(p: Page, name: string) {
  await press(p, 'bridge');
  await openReadyMade(p); // Revised 2027-01-01 (the user agreed)
  await click(shelf(p).filter({ hasText: new RegExp('^' + name + '( ·|$)') }));
}

export async function whole(p: Page, b: Bridge) {
  await expect(d(p, 'bridge')).toContainText(b.name);
  expect(await state(p)).toMatchObject({
    bridge: { kind: 'starter', ready: b.id }, phase: 'ready', frame: 0, firstBreak: null,
    tally: { pieces: b.design.members.length, broken: 0, loose: 0 },
  });
  const site = await level(p);
  expect(site.id).toBe(b.site.id);
  expect(site.pierSlots.filter(s => s.bought).map(s => s.id)).toEqual(b.design.piers ?? []);
  expect(await onScreen(p)).toEqual({ joints: b.design.joints, members: b.design.members });
}

export async function pick(p: Page, kind: 'rock' | 'monster') {
  await press(p, 'disaster');
  await press(p, 'pick-' + kind);
  expect(await state(p)).toMatchObject({ disaster: kind });
}
