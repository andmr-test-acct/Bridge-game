// Where you can build in the Sandbox (S14). DOM-free. A new site's ground is its campaign level's; nothing else of the level comes
// with it. tests/fixtures/sandbox/sites.json holds the ground written out: if a source level changes, write its old ground in here.
import { DEFAULT_LEVEL, type LevelSpec } from '../core/level';
import { MATERIAL_IDS } from '../core/materials';
// The level files are read directly, not through the packs, which a test build may replace.
import { loadLevel } from '../core/level-schema';
import softGround from '../levels/l02.json' with { type: 'json' };
import riverCrossing from '../levels/l03.json' with { type: 'json' };
import steelArch from '../levels/world/steel-arch.json' with { type: 'json' };
import stoneViaduct from '../levels/world/stone-viaduct.json' with { type: 'json' };
import { scenarioOf } from './save-format';
import { STARTER } from './starter-bridge';

const materials = [...MATERIAL_IDS];

function site(id: string, name: string, source: unknown, line: string, maxY?: number) {
  const ground = scenarioOf(loadLevel(source));
  delete ground.vehicles;
  if (maxY) ground.buildArea = { ...ground.buildArea, maxY };
  const level: LevelSpec = { ...ground, id: `sandbox:${id}`, name, materials, budget: DEFAULT_LEVEL.budget, vehicleChoice: true, gridSpacing: 1 };
  return { line, level };
}

const rect = (x0: number, x1: number, top: number, bottom: number) =>
  ({ polygon: [{ x: x0, y: top }, { x: x1, y: top }, { x: x1, y: bottom }, { x: x0, y: bottom }] });

/** High rocks, for cables: no campaign level's ground. */
const high: LevelSpec = {
  schemaVersion: 2, id: 'sandbox:high', name: 'High rocks', gridSpacing: 1, materials, budget: DEFAULT_LEVEL.budget, vehicleChoice: true,
  // The two walls, and a rock behind each top support.
  terrain: { banks: [rect(-8, 0, 0, -12), rect(22, 30, 0, -12), rect(-2, 0, 9, 0), rect(22, 24, 9, 0)] },
  anchors: [[0, 0], [22, 0], [0, 9], [22, 9]].map(([x, y], i) => ({ id: `A${i + 1}`, x, y, type: 'rock', support: 'pin' })),
  buildArea: { minX: -1, minY: -4, maxX: 23, maxY: 10 }, mirrorAxisX: 11,
  road: { start: { x: 0, y: 0 }, end: { x: 22, y: 0 } }, goal: { x: 23 }, mood: 'quarry-midday',
};

export const SITES: readonly { line: string; level: LevelSpec }[] = [
  { line: '12 m wide. Supports 2 m down each side.', level: STARTER.level },
  site('river', 'River', riverCrossing, '16 m wide. Buy piers to stand in the water.'),
  site('soft', 'Soft ground', softGround, '8 m wide. Supports pull out if they carry too much.'),
  site('gorge', 'Deep gorge', steelArch, '24 m wide. Supports 5 m down the walls.', 6),
  site('wide', 'Wide river', stoneViaduct, '24 m wide. Buy piers for a long bridge.', 6),
  { line: '22 m wide. Rocks 9 m up on each side for cables.', level: high },
];

/** The site with this level ID; today's Sandbox for a missing or unknown one. */
export const siteOf = (id?: string) => SITES.find((s) => s.level.id === id) ?? SITES[0];
