// M22 test data: sandbox saves made with the real S1 store (AC-S1-01 to 07, already built) from the levels' own JSON.
// No vitest or Playwright imports, so the logic tests and the browser spec both use it. Designs are the levels' own
// reference (levels 1 and the world pack only), or only its road pieces (a bridge that falls).
import fs from 'node:fs';
import path from 'node:path';
import { loadLevel } from '../../../../src/core/level-schema';
import { SandboxStore, type SandboxStorage } from '../../../../src/sandbox/store';
import { REPO_ROOT } from '../../../support/repo';

export const SAVE_PREFIX = 'bridge-game.sandbox.save.';
export const saveKey = (id: string) => SAVE_PREFIX + id;

export const FIRST = 'first-crossing';
export const STONE = 'stone-arch';
export const VIADUCT = 'stone-viaduct';
const FILES: Record<string, string> = {
  [FIRST]: 'src/levels/l01.json',
  [STONE]: 'src/levels/world/stone-arch.json',
  [VIADUCT]: 'src/levels/world/stone-viaduct.json',
};

export interface PlainDesign {
  schemaVersion: 1;
  joints: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: string }[];
}

export const EMPTY: PlainDesign = { schemaVersion: 1, joints: [], members: [] };

const raw = (levelId: string) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, FILES[levelId]), 'utf8'));

export const reference = (levelId: string): PlainDesign => raw(levelId).reference;

/** The reference's road pieces on their own: it falls. */
export function roadOnly(levelId: string): PlainDesign {
  const ref = reference(levelId);
  const members = ref.members.filter((m) => m.material === 'road');
  const used = new Set(members.flatMap((m) => [m.a, m.b]));
  return { schemaVersion: 1, joints: ref.joints.filter((j) => used.has(j.id)), members };
}

export interface SaveSpec {
  levelId?: string;
  name?: string;
  design?: PlainDesign;
  /** A copied budget other than the level's. */
  budget?: number;
}

/** Create a save in `storage`, as the sandbox's screens will; returns its ID ('s1', 's2', …). */
export function createSave(storage: SandboxStorage, { levelId = FIRST, name = 'My bridge', design = EMPTY, budget }: SaveSpec = {}): string {
  const level = loadLevel(raw(levelId));
  const store = new SandboxStore(storage, () => new Date('2026-12-23T12:00:00.000Z'));
  const result = store.create({
    level: budget === undefined ? level : { ...level, budget },
    packId: level.pack ?? 'main',
    name,
    start: 'empty',
    design: design as never,
  });
  if (!result.ok) throw new Error(`fixture: the save was not created: ${result.reason}`);
  return result.id;
}
