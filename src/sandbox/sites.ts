// Where you can build in the Sandbox (S14). DOM-free. A new site's ground is its campaign level's; nothing else of the level comes
// with it. tests/fixtures/sandbox/sites.json holds the ground written out: if a source level changes, write its old ground in here.
import { DEFAULT_LEVEL, type LevelSpec } from '../core/level';
import { MATERIAL_IDS } from '../core/materials';
import { ALL_LEVELS } from '../levels/packs';
import { scenarioOf } from './save-format';
import { STARTER } from './starter';

const materials = [...MATERIAL_IDS];

function site(id: string, name: string, source: string, line: string, maxY?: number) {
  const ground = scenarioOf(ALL_LEVELS.find((l) => l.id === source)!);
  delete ground.vehicles;
  if (maxY) ground.buildArea = { ...ground.buildArea, maxY };
  const level: LevelSpec = { ...ground, id: `sandbox:${id}`, name, materials, budget: DEFAULT_LEVEL.budget, vehicleChoice: true, gridSpacing: 1 };
  return { line, level };
}

export const SITES: readonly { line: string; level: LevelSpec }[] = [
  { line: '12 m wide. Supports 2 m down each side.', level: STARTER.level },
  site('river', 'River', 'river-crossing', '16 m wide. Buy piers to stand in the water.'),
  site('soft', 'Soft ground', 'soft-ground', '8 m wide. Supports pull out if they carry too much.'),
  site('gorge', 'Deep gorge', 'steel-arch', '24 m wide. Supports 5 m down the walls.', 6),
  site('wide', 'Wide river', 'stone-viaduct', '24 m wide. Buy piers for a long bridge.', 6),
];

/** The site with this level ID; today's Sandbox for a missing or unknown one. */
export const siteOf = (id?: string) => SITES.find((s) => s.level.id === id) ?? SITES[0];
