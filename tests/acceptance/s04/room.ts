import type { Design } from '../../../src/core/design';
import { loadLevel } from '../../../src/core/level-schema';
import { SandboxStore } from '../../../src/sandbox/store';
import { expect, type Page } from '@playwright/test';
import * as flags from '../../support/guide-flag';
import type { DisasterRun } from '../../../src/ui/sandbox/disaster-run';
import type { EventStrength } from '../../../src/core/event-plan';
import { FIRST, reference, STONE, type PlainDesign } from '../m22/support/saves';
import { boot, cleared, list, seed } from '../s01/ui';
import { openMyBridges, openReadyMade } from '../../support/my-bridges';
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../support/repo';
export const fixture = (name: string): PlainDesign => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/acceptance/s04', name + '.json'), 'utf8'));

export const choices = {
  crossing: { name: 'Little bridge', design: reference(FIRST) },
  cut: { name: 'Empty banks' },
  arch: { name: 'Arch', levelId: STONE, design: reference(STONE) },
  damaged: { name: 'Raised joint', levelId: STONE, design: fixture('damaged') },
  instant: { name: 'Missing brace', levelId: STONE, design: fixture('instant') },
};
export type Bridge = keyof typeof choices | 'starter';
export const d = (p: Page, id: string) => p.getByTestId('destroy-' + id).filter({ visible: true });
// Revised 2026-12-29 (M27 slice B): from Create, Destroy it opens from the list (the starter row). Both work.
export const enter = (p: Page) => p.getByTestId('sandbox-destroy').or(p.getByTestId('sandbox-starter')).first();
export const press = (p: Page, id: string) => d(p, id).click();
export const key = 'bridge-game.forces';

type State = Pick<DisasterRun, 'phase' | 'frame' | 'traffic' | 'strength' | 'ending' | 'firstBreak' | 'closest' | 'tally' | 'history'> & {
  bridge: { name: string; kind: string; saveId: string | null }; replaying: boolean; still: number | null;
};
interface Hook {
  getDestroyState(): State | null;
  stepDestroy(frames: number): void;
  getFixMarks(): { id: string; colour: string; edge: string }[];
  getForces(): { view: string; source: string; picked: { id: string; kind: string } | null } | null;
}
export const state = (p: Page) => p.evaluate(() => {
  const s = (window.__bridgeTest as unknown as Hook).getDestroyState();
  if (!s) return null;
  const { history: _history, ...small } = s;
  return small;
});
export const step = (p: Page, frames: number) => p.evaluate(n => (window.__bridgeTest as unknown as Hook).stepDestroy(n), frames);
export const marks = (p: Page) => p.evaluate(() => (window.__bridgeTest as unknown as Hook).getFixMarks());
export const forces = (p: Page) => p.evaluate(() => (window.__bridgeTest as unknown as Hook).getForces());
export const recorded = (p: Page, frame: number) => p.evaluate(k => {
  const f = (window.__bridgeTest as unknown as Hook).getDestroyState()!.history.frames.find(f => f.index === k)!;
  return { vehicles: f.vehicles, utilisation: Array.from(f.utilisation), event: (f as typeof f & { event?: { offset: { x: number; y: number } } }).event };
}, frame);

export async function open(p: Page, url: string, data = seed()) {
  // M23's shared opener otherwise forces the detailed view on every page.
  (flags as { keepForces?: (p: Page) => void }).keepForces?.(p);
  await boot(p, url, data, cleared);
  await list(p);
  expect(await enter(p).isVisible(), 'Sandbox offers Destroy it (sandbox-destroy)').toBe(true);
  await enter(p).click();
  await expect(d(p, 'room')).toBeVisible();
  expect(await p.evaluate(() => 'getDestroyState' in window.__bridgeTest!), 'Destroy it exposes the live run').toBe(true);
}
export async function choose(p: Page, name: string, readyMade = false) {
  await press(p, 'bridge');
  // Revised 2027-01-01 (the user agreed)
  if (readyMade) await openReadyMade(p);
  else await openMyBridges(p);
  await d(p, 'shelf').getByRole('button', { name: new RegExp(name) }).click();
  await expect(d(p, 'bridge')).toContainText(name);
}
export async function scene(p: Page, url: string, bridge: Bridge = 'starter', view = 'hard') {
  await open(p, url, { ...seed(bridge === 'starter' ? [] : [choices[bridge]]), [key]: view });
  if (bridge !== 'starter') await choose(p, choices[bridge].name);
  // Freeze before the first press so a slow machine cannot consume a guard interval.
  await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now()) + 1000));
}
export async function shake(p: Page, strength: EventStrength = 'severe', traffic = true) {
  if (strength !== 'severe') await press(p, strength);
  if (!traffic) await press(p, 'traffic');
  await press(p, 'shake');
}
export async function card(p: Page, strength: EventStrength = 'severe', traffic = true) {
  await shake(p, strength, traffic);
  await step(p, 2200);
  if ((await state(p))?.replaying) {
    await p.clock.runFor(850);
    await press(p, 'skip');
  }
  await expect(d(p, 'card')).toBeVisible();
}
export async function why(p: Page, strength: EventStrength = 'severe', traffic = true) {
  await card(p, strength, traffic);
  await p.clock.runFor(550);
  await press(p, 'why');
  await expect(d(p, 'why-card')).toBeVisible();
  await expect(d(p, 'card')).toBeHidden();
}

// S1's shared seed helper only knows three levels. Use the real store for the other sites.
export function customSave(site: 'l02' | 'wider-gap', name: string, design?: PlainDesign) {
  const level = loadLevel(JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'src/levels', site + '.json'), 'utf8')));
  const items = new Map<string, string>();
  const store = new SandboxStore({
    getItem: k => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v),
    removeItem: k => void items.delete(k), get length() { return items.size; }, key: i => [...items.keys()][i] ?? null,
  }, () => new Date('2026-12-26T00:00:00Z'));
  const result = store.create({ level, name, start: 'empty', packId: 'main', design: (design ?? level.reference) as Design });
  expect(result, 'S1 accepts the fixture').toMatchObject({ ok: true });
  return Object.fromEntries(items);
}
