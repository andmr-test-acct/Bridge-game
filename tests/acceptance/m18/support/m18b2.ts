// M18b2: the Railway truss as the game loads it, the words and drafts it is built from, and the designs of AC-M18-22 to 26.
// Node only. Needs src/levels/world/railway-truss.json (M18b2) for everything that says "shipped".
import fs from 'node:fs';
import path from 'node:path';
import type { Design } from '../../../../src/core/design';
import type { LevelSpec } from '../../../../src/core/level';
import { REPO_ROOT } from '../../../support/repo';
import { designIn, worldPack } from './m18-stone';

export type Json = Record<string, unknown>;
export interface DesignJson {
  schemaVersion: 1;
  joints: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: string }[];
}
export interface Words {
  hints: { text: string[]; why: string[] };
  description?: string;
  why?: string;
  card?: Json;
}
export interface KnownDesign { name: string; by: string; found: string; cost: number; design: unknown }

export const TRUSS_ID = 'railway-truss';
export const TRAIN = ['locomotive', 'wagon', 'wagon'];
const read = <T = Json>(rel: string): T => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8')) as T;

/** The one file holding every new word (provisional, 2026-12-23). */
export const wordingB2 = () => read<{ levels: Record<'stone-arch' | 'stone-viaduct' | 'railway-truss', Words> }>('tests/fixtures/m18/wording-b2.json').levels;
/** The level as drafted: geometry, reference and card drawing; no words. */
export const trussDraft = () => read('tests/fixtures/m18/railway-truss-draft.json');
export const shippedRaw = (id: string) => read(`src/levels/world/${id}.json`);
export const trussWrongFixture = () => read('tests/fixtures/levels-wrong/railway-truss.json');
export const trussKnownFixture = () => read<{ designs: KnownDesign[] }>('tests/fixtures/known-designs/railway-truss.json').designs;

/** The shipped Railway truss (the world pack's level with ID "railway-truss"). */
export function railwayTruss(): LevelSpec {
  const level = worldPack().levels.find((l) => l.id === TRUSS_ID);
  if (!level) throw new Error('the world pack has no level "railway-truss"');
  return level as LevelSpec;
}

export const referenceJson = (): DesignJson => structuredClone((trussDraft() as { reference: DesignJson }).reference);
export const trussReference = (level: LevelSpec = railwayTruss()): Design => designIn(level, referenceJson());
export const trussWrong = (level: LevelSpec = railwayTruss()): Design => designIn(level, (trussWrongFixture() as { design: unknown }).design);

/** The joints a set of members uses (anchors aren't joints). */
const used = (d: DesignJson, members: DesignJson['members']) => d.joints.filter((j) => members.some((m) => m.a === j.id || m.b === j.id));

/** The reference's road on its own: nothing holds it up. */
export function roadOnly(): DesignJson {
  const d = referenceJson();
  const members = d.members.filter((m) => m.material === 'road');
  return { ...d, joints: used(d, members), members };
}
/** The reference without its last road piece, so the road stops 2 m short of the far bank. */
export function shortRoad(): DesignJson {
  const d = referenceJson();
  return { ...d, members: d.members.filter((m) => !(m.material === 'road' && m.b === 'A2')) };
}
/** The reference made 2 m deep above and below in place of 2.5 m ($25,182): a chord is pulled apart under the train. */
export function twoMetreBox(): DesignJson {
  const d = referenceJson();
  return { ...d, joints: d.joints.map((j) => ({ ...j, y: Math.sign(j.y) * Math.min(Math.abs(j.y), 2) })) };
}
