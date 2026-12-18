// Helpers for M18a1's tests (docs/acceptance/M18-real-bridges.md, "Test-only fixture pack"): the fixture pack `world` of two
// levels (copies of First crossing, tests/fixtures/m18/world-fixture-1.json and -2.json, pack "world", materials road and wood),
// the saved-progress fixtures, and the init script that puts the fixture on window.__bridgePackOverrides. Node only; reads files
// with fs and imports nothing from src/ (Playwright can't load the JSON modules under src/levels).
import fs from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { REPO_ROOT } from './repo';

export const FIXTURE_IDS = ['world-fixture-1', 'world-fixture-2'] as const;
export const WORLD_TITLE = 'Bridges of the world';
export const MAIN_TITLE = 'First bridges';
export const PROGRESS_KEY = 'bridge-game.progress';

export type Json = Record<string, unknown>;

/** The fixture pack's raw levels, in play order. */
export const fixtureLevels = (): Json[] => FIXTURE_IDS.map((id) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m18', `${id}.json`), 'utf8')) as Json);

/** A saved profile from tests/fixtures/progress/ (M18a1's rows of AC-M18-02), as parsed JSON. */
export const savedProgress = (name: string): { version: number; levels: Record<string, Json> } => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/progress', `${name}.json`), 'utf8'));

/** Before the app starts: replace the world pack's raw levels (default: the two fixture levels; [] for a pack with no levels). */
export async function usePackFixtureOn(page: Page, world: unknown[] = fixtureLevels()): Promise<void> {
  await page.addInitScript((w) => {
    (window as unknown as { __bridgePackOverrides: unknown }).__bridgePackOverrides = { world: w };
  }, world);
}

/** Before the app starts: put a saved profile in localStorage, once (a reload keeps what the game has saved since). */
export async function useSavedProgressOn(page: Page, name: string): Promise<void> {
  const text = JSON.stringify(savedProgress(name));
  await page.addInitScript(
    ({ key, text }) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, text);
    },
    { key: PROGRESS_KEY, text },
  );
}

/** A level's raw JSON by ID: the fixture levels, else a bundled file (src/levels, whatever the file is called). */
export function levelJsonById(id: string): Json {
  const fx = fixtureLevels().find((l) => l.id === id);
  if (fx) return fx;
  const dir = path.join(REPO_ROOT, 'src/levels');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Json;
    if (raw.id === id) return raw;
  }
  throw new Error(`no level with id "${id}"`);
}
