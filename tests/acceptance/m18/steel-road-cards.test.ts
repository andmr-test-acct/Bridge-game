// M18b2 acceptance: a plain road gets advice that works on steel levels too (AC-M18-56, which revises AC-M19-12). Logic only.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-56): on a level whose materials include steel, and neither wood nor
// masonry, `mechanism` has the `bare-road` and `loose-tops` variants of AC-M19-12, on the same conditions, with "steel" for
// "wood" (and a steel piece is what is tried between the tops). Levels with wood or stone keep the cards they have.
// The designs are M19b1's (tests/fixtures/m19/), their wood swapped for steel.
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import type { LevelSpec } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { diagnose } from '../../../src/learning/diagnosis';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { playOut } from '../../support/diagnosis';
import { loadFixture } from '../../support/game';
import { railwayTruss, roadOnly } from './support/m18b2';

const PHYSICS =
  "A square, or any four-sided panel with no diagonal, can fold flat, because its joints can swing without stretching or squashing any member. A triangle can't: its three sides fix its shape. So a bridge needs triangles wherever it has to hold its shape under load.";
const bareRoad = (vehicle: string) => ({
  title: 'Nothing is holding the road up',
  what: `Your road is a row of pieces joined end to end, and nothing holds up the joints between them. So it folds as soon as the ${vehicle} drives on.`,
  why: "Road pieces can swing where they join, like the links of a chain. Triangles can't fold, so they keep the road straight.",
  physics: PHYSICS,
  fixes: ['Make a triangle on each road piece: join both its ends to a point above it with two steel pieces.', 'Then join the tops of the triangles to each other with steel.'],
});
const LOOSE_TOPS = {
  title: 'The tops of your triangles are loose',
  what: 'Each triangle keeps its shape, but nothing joins one to the next. So they tip, and the road folds between them.',
  why: 'The road joints work like hinges. Joining the tops stops the triangles tipping towards each other.',
  physics: PHYSICS,
  fixes: ['Join the top of each triangle to the next one with a steel piece.', 'Keep the tops about 1 m or more above the road: a very low bridge is squeezed too hard.'],
};

interface Json {
  schemaVersion: 1;
  joints: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: string }[];
}
const inSteel = (name: string): Json => {
  const d = loadFixture<Json>(`m19/${name}.json`);
  return { ...d, members: d.members.map((m) => ({ ...m, material: m.material === 'wood' ? 'steel' : m.material })) };
};

/** First crossing with other materials, and nothing that belongs to its own. */
function firstCrossingWith(materials: string[]): LevelSpec {
  const json = structuredClone(BUNDLED_LEVEL_JSON.find((l) => (l as { id: string }).id === 'first-crossing')) as Record<string, unknown>;
  json.materials = materials;
  for (const key of ['reference', 'hints', 'why', 'calibration']) delete json[key];
  return loadLevel(json) as LevelSpec;
}

function cardOf(level: LevelSpec, json: unknown) {
  const design = parseDesign(JSON.stringify(json), { anchorIds: level.anchors.map((a) => a.id) });
  const played = playOut(level, design);
  return diagnose({ level, design, result: played.result, vehicles: played.vehicles });
}

describe('AC-M18-56: a steel level’s plain road', () => {
  const steel = firstCrossingWith(['road', 'steel']);

  it('AC-M18-56: road only, and road with one triangle, get bare-road with "steel" in both fixes', () => {
    for (const name of ['road-only', 'one-triangle']) {
      const d = cardOf(steel, inSteel(name));
      expect([d.rule, d.variant], name).toEqual(['mechanism', 'bare-road']);
      expect(d.card, name).toEqual(bareRoad('car'));
    }
  });

  it('AC-M18-56: four loose triangles get loose-tops with "a steel piece"', () => {
    const d = cardOf(steel, inSteel('loose-tops'));
    expect([d.rule, d.variant]).toEqual(['mechanism', 'loose-tops']);
    expect(d.card).toEqual(LOOSE_TOPS);
  });

  it('AC-M18-56: a road on its own on the Railway truss gets bare-road, naming the train', () => {
    const d = cardOf(railwayTruss(), roadOnly());
    expect([d.rule, d.variant]).toEqual(['mechanism', 'bare-road']);
    expect(d.card).toEqual(bareRoad('train'));
  });

  it('AC-M18-56: (guard) a level with neither wood nor steel keeps today’s card', () => {
    const d = cardOf(firstCrossingWith(['road', 'cable']), loadFixture('m19/road-only.json'));
    expect([d.rule, d.variant, d.card.title]).toEqual(['mechanism', null, 'Part of the bridge can fold']);
  });

  it('AC-M18-56: (guard) a level with wood keeps the wood words, steel or not', () => {
    const d = cardOf(firstCrossingWith(['road', 'wood', 'steel']), loadFixture('m19/road-only.json'));
    expect([d.variant, d.card.fixes[1]]).toEqual(['bare-road', 'Then join the tops of the triangles to each other with wood.']);
  });
});
