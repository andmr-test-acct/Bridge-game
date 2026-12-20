// M18b1: browser helpers for the card and the book. Uses the card fixture pack (tests/fixtures/m18/world-card-fixture-1 and -2.json:
// copies of world-fixture-1 and -2 with short cards; ids unchanged). Node only; imports nothing from src/.
import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import { byTestId } from '../../../support/game';
import { fastForwardUntil } from '../../../support/clock';
import { getCard, type CardInfo } from '../../../support/hook-m18b1';
import { openApp, runTest, screen, useDesign } from '../../../support/loop';
import { usePackFixtureOn, useSavedProgressOn, type Json } from '../../../support/m18-packs';
import { REPO_ROOT } from '../../../support/repo';
import type { ResultInfo } from '../../../support/hook';

export const cardLevels = (): Json[] => [1, 2].map((n) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, `tests/fixtures/m18/world-card-fixture-${n}.json`), 'utf8')) as Json);
export const cardOf = (n: 1 | 2) => cardLevels()[n - 1].card as { name: string; place: string; year: string; span: string; why: string; more: string[]; link: string };
export const cardRef = (id: string) => cardLevels().find((l) => l.id === id)!.reference;
export const FIX = ['world-fixture-1', 'world-fixture-2'] as const;

/** Open the app (card fixture pack, a save), press Play, tap or click a level's tile (the pack's level select). */
export async function openCardLevel(page: Page, url: string, id: string, opts: { save?: string; touch?: boolean } = {}) {
  await usePackFixtureOn(page, cardLevels());
  await useSavedProgressOn(page, opts.save ?? 'm18-before-m18-all-ten');
  await openApp(page, url);
  const tap = async (l: ReturnType<typeof byTestId>) => (opts.touch ? l.tap() : l.click());
  await tap(byTestId(page, 'menu-play'));
  const tile = page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`);
  await tile.scrollIntoViewIfNeeded();
  await tap(tile);
  await expect.poll(() => screen(page)).toBe('build');
}

/** Run the level's reference (a pass) and wait for the result panel. */
export async function passReference(page: Page, id: string): Promise<ResultInfo> {
  await useDesign(page, cardRef(id));
  const r = await runTest(page);
  expect(r.passed, `${id} reference passes`).toBe(true);
  return r;
}

/** With the fake clock, let the card's delay (about 0.6 s) pass: until the card is open or `maxMs` of page time is up. */
export async function waitForCard(page: Page, maxMs = 3000): Promise<CardInfo> {
  await fastForwardUntil(page, async () => (await getCard(page)).open, maxMs, 100);
  return getCard(page);
}

/** Let the same time pass when no card is expected, then say what the hook reports. */
export async function letTimePass(page: Page, ms = 2000): Promise<CardInfo> {
  await page.clock.runFor(ms);
  return getCard(page);
}

export type Box = { x: number; y: number; width: number; height: number };
export const boxOf = async (page: Page, testId: string): Promise<Box | null> => (await byTestId(page, testId).count() ? byTestId(page, testId).boundingBox() : null);
export const overlap = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
