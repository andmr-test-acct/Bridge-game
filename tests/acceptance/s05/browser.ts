// PR B. S4's open installs the fake clock through useTestBuild.
import { expect, type Page } from '@playwright/test';
import { SandboxStore } from '../../../src/sandbox/store';
import { drawnStructure } from '../../support/hook-m14';
import { choose, d, open, press, scene, state } from '../s04/room';
import type { Draw, Kind, Look, Spot } from './contract';
import { saved } from './browser-fixtures';

export async function read(p: Page) {
  const s = await state(p);
  expect(s, 'Destroy it has an active run').not.toBeNull();
  return s as NonNullable<typeof s> & { disaster: Kind; look: Look | null; spot: Spot; monster: Draw | null };
}
export async function pick(p: Page, kind: Kind = 'monster') {
  expect(await d(p, 'disaster').isVisible(), 'Disaster button is visible').toBe(true);
  await press(p, 'disaster');
  await press(p, 'pick-' + kind);
  await expect(d(p, 'disasters')).toBeHidden();
  expect((await read(p)).disaster).toBe(kind);
}
export async function start(p: Page, url: string, bridge: 'starter' | 'crossing' | 'arch' | 'heavy' | 'wide' = 'starter') {
  if (bridge === 'heavy' || bridge === 'wide') {
    const { level, design } = saved(bridge === 'heavy' ? 'heavy-river' : 'wider-gap');
    const items = new Map<string, string>();
    const store = new SandboxStore({
      getItem: k => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v),
      removeItem: k => void items.delete(k), get length() { return items.size; }, key: i => [...items.keys()][i] ?? null,
    }, () => new Date('2026-12-26T00:00:00Z'));
    expect(store.create({ level, design, name: 'Saved bridge', start: 'empty', packId: 'main' })).toMatchObject({ ok: true });
    await open(p, url, Object.fromEntries(items));
    await choose(p, 'Saved bridge');
    await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now()) + 1000));
  } else await scene(p, url, bridge);
  await pick(p);
}
export async function noSelection(p: Page) {
  const drawn = await drawnStructure(p);
  expect(drawn.members.length).toBeGreaterThan(0);
  expect(drawn.members.some(m => m.selected || m.underlay?.toLowerCase() === '#5a2d82')).toBe(false);
  expect(drawn.joints.some(j => j.ring.colour.toLowerCase() === '#5a2d82')).toBe(false);
}
export async function label(p: Page, again = false) {
  const button = d(p, 'shake');
  if (p.viewportSize()!.width < 1100 && (await button.innerText()).trim() === 'Call it!') {
    await expect(button).toHaveAccessibleName('Call it! Call the monster');
  } else await expect(button).toHaveText(again ? 'Call it again' : 'Call the monster!');
}
