// S13 test fixtures: saved bridges to open in Destroy it. No vitest or Playwright imports, so the logic helper (room.ts) and the
// specs both use it.
import fs from 'node:fs';
import path from 'node:path';
import type { Design } from '../../../src/core/design';
import { DEFAULT_LEVEL, type LevelSpec } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import type { VehicleChoice } from '../../../src/core/vehicles';
import { saveCopy } from '../../../src/sandbox/save-copy';
import { STARTER } from '../../../src/sandbox/starter';
import { SandboxStore, type SandboxStorage } from '../../../src/sandbox/store';
import { REPO_ROOT } from '../../support/repo';

const json = (file: string) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, file), 'utf8'));
export const SITES = {
  starter: null,
  soft: 'src/levels/l02.json',
  stone: 'src/levels/world/stone-arch.json',
  heavy: 'src/levels/heavy-river.json',
  river: 'src/levels/l03.json',
  viaduct: 'src/levels/world/stone-viaduct.json',
} as const;
export type Site = keyof typeof SITES;

export interface BridgeSpec {
  site: Site;
  /** A design in tests/acceptance/s04, by name. Otherwise the starter's design, or the level's reference. */
  fixture?: 'support' | 'damaged' | 'instant';
  vehicle?: VehicleChoice;
  /** A piece left out of the design. */
  without?: string;
  name?: string;
}

export function memory() {
  const items = new Map<string, string>();
  const storage: SandboxStorage = {
    getItem: (k) => items.get(k) ?? null, setItem: (k, v) => void items.set(k, v),
    removeItem: (k) => void items.delete(k), get length() { return items.size; }, key: (i) => [...items.keys()][i] ?? null,
  };
  return { items, storage, store: new SandboxStore(storage, () => new Date('2026-12-28T00:00:00Z')) };
}

export function create(store: SandboxStore, { site, fixture, vehicle = 'car', without, name = 'S13 bridge' }: BridgeSpec): string {
  const file = SITES[site];
  const level: LevelSpec = file ? loadLevel(json(file)) : DEFAULT_LEVEL;
  let design = (fixture ? json(`tests/acceptance/s04/${fixture}.json`) : file ? json(file).reference : STARTER.design) as Design;
  if (without) design = { ...design, members: design.members.filter((m) => m.id !== without) };
  const made = saveCopy(store, { level, packId: level.pack ?? 'main', name, design, vehicle });
  if (!made.ok) throw new Error(`fixture: the save was not created: ${made.reason}`);
  return made.id;
}

/** localStorage entries holding these bridges, to seed a page with. */
export function savedBridges(specs: BridgeSpec[]): Record<string, string> {
  const { items, store } = memory();
  for (const spec of specs) create(store, spec);
  return Object.fromEntries(items);
}
