// M37 fixtures shared by the logic and browser tests. Pure: no Vitest or Playwright. Designs are read from the level files (never
// written out here), so nothing in these tests shows a level's answer.
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT } from '../../support/repo';

export interface PlainDesign {
  schemaVersion: 1;
  joints: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: string }[];
  piers?: string[];
  origin?: 'solution';
}
export interface RawLevel {
  id: string;
  name: string;
  pack: string;
  vehicles: string[];
  materials: string[];
  anchors: { id: string; x: number; y: number }[];
  pierSlots?: { id: string }[];
  reference: PlainDesign;
}

const files = ['src/levels', 'src/levels/world'].flatMap((dir) =>
  fs.readdirSync(path.join(REPO_ROOT, dir)).filter((f) => f.endsWith('.json')).map((f) => path.join(REPO_ROOT, dir, f)));
const levels = new Map(files.map((f) => JSON.parse(fs.readFileSync(f, 'utf8')) as RawLevel).map((l) => [l.id, l]));

export function rawLevel(id: string): RawLevel {
  const level = levels.get(id);
  if (!level) throw new Error(`fixture: no level ${id}`);
  return level;
}

export const reference = (id: string): PlainDesign => structuredClone(rawLevel(id).reference);
/** The reference with its first `n` wood pieces in steel: dearer, and a different bridge. */
export function dearer(id: string, n = 1): PlainDesign {
  const d = reference(id);
  const wood = d.members.filter((m) => m.material === 'wood').slice(0, n);
  if (wood.length !== n) throw new Error(`fixture: ${id} has no ${n} wood pieces`);
  for (const m of wood) m.material = 'steel';
  return d;
}
/** As it comes out of the solution hint. */
export const fromSolution = (id: string): PlainDesign => ({ ...reference(id), origin: 'solution' });
/** A bridge that no longer fits its level: it buys a pier the level doesn't have. */
export const misfit = (id: string): PlainDesign => ({ ...reference(id), piers: ['P99'] });

/** One level's saved progress, as the game writes it. `lastPass` is M37's new field; leave it out for a save from before M37. */
export interface Rec {
  stars: number;
  ownStars: number;
  assistedStars: number;
  hints: number;
  best: { stars: number; cost: number; design: PlainDesign } | null;
  last: PlainDesign | null;
  lastPass?: PlainDesign;
}
/** Passed on your own: best is this bridge. */
export const own = (design: PlainDesign, last: PlainDesign = design): Rec =>
  ({ stars: 1, ownStars: 1, assistedStars: 0, hints: 0, best: { stars: 1, cost: 99_999, design }, last, lastPass: design });
/** Passed only with help. */
export const helped = (last: PlainDesign | null, lastPass?: PlainDesign): Rec =>
  ({ stars: 1, ownStars: 0, assistedStars: 1, hints: 4, best: null, last, ...(lastPass && { lastPass }) });
export const saveFile = (records: Record<string, Rec>) => ({ version: 1, levels: records });
export const PROGRESS = 'bridge-game.progress';
