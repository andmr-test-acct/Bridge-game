// M18c: the three new world levels (Covered wooden truss, Tied arch, Steel arch): their words, drafts, designs and saves.
// Node only; imports nothing from src/, so the browser specs can use it too.
import fs from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { PROGRESS_KEY, savedProgress, type Json } from '../../../support/m18-packs';
import { REPO_ROOT } from '../../../support/repo';

export type { Json };
export interface DesignJson {
  schemaVersion: 1;
  joints: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: string }[];
}
export interface Words {
  description: string;
  hints: { text: string[]; why: string[] };
  why: string;
  card: Json & { name: string; place: string; about: string };
}
export interface KnownDesign { name: string; by: string; found: string; cost: number; design: DesignJson }

export const NEW_IDS = ['covered-truss', 'tied-arch', 'steel-arch'] as const;
export type NewId = (typeof NEW_IDS)[number];
/** The pack's first six levels, in play order (M18d adds more after them). */
export const FIRST_SIX = ['stone-arch', 'covered-truss', 'stone-viaduct', 'tied-arch', 'railway-truss', 'steel-arch'] as const;

const read = <T = Json>(rel: string): T => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8')) as T;

/** The one file holding every new word (agreed 2026-12-23). */
export const wordingC = () => read<{ levels: Record<NewId, Words> }>('tests/fixtures/m18/wording-c.json').levels;
/** A level as drafted: geometry, prices, reference and card drawing; no words and no calibration. */
export const draftOf = (id: NewId) => read<Json & { reference: DesignJson; card: { picture: string } }>(`tests/fixtures/m18/${id}-draft.json`);
/** The level file the build adds. Fails, saying so, until it's there. */
export function shippedOf(id: string): Json {
  const rel = `src/levels/world/${id}.json`;
  if (!fs.existsSync(path.join(REPO_ROOT, rel))) throw new Error(`${rel} isn't there yet (M18c)`);
  return read(rel);
}
export const wrongOf = (id: NewId) => read<{ level: string; rule: string; design: DesignJson }>(`tests/fixtures/levels-wrong/${id}.json`);
export const knownOf = (id: NewId) => read<{ designs: KnownDesign[] }>(`tests/fixtures/known-designs/${id}.json`).designs;

/** A design without the members `drop` picks, and without the joints that leaves loose. */
export function without(d: DesignJson, drop: (m: DesignJson['members'][number]) => boolean): DesignJson {
  const members = d.members.filter((m) => !drop(m));
  return { ...d, members, joints: d.joints.filter((j) => members.some((m) => m.a === j.id || m.b === j.id)) };
}

/** Saved progress with all ten main levels passed, and a star on each world level named. */
export function saveWith(world: readonly string[]): { version: number; levels: Record<string, Json> } {
  const save = savedProgress('m18-before-m18-all-ten');
  for (const id of world) save.levels[id] = { stars: 1, ownStars: 1, assistedStars: 0, hints: 0, best: null, last: null };
  return save;
}
/** Before the app starts: that save, once (a reload keeps what the game has saved since). */
export async function useWorldStarsOn(page: Page, world: readonly string[]): Promise<void> {
  await page.addInitScript(({ key, text }) => { if (localStorage.getItem(key) === null) localStorage.setItem(key, text); }, { key: PROGRESS_KEY, text: JSON.stringify(saveWith(world)) });
}
