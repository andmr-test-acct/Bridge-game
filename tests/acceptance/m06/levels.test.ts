// M6 acceptance: the level schema, upgrades, bundled levels, piers, soil anchors, road ends and the starter levels
// (AC-M6-01 to 05, AC-M6-19, AC-M6-20).
//
// Contract:
//   src/core/level-schema.ts:
//     LEVEL_SCHEMA_VERSION = 2
//     migrateLevel(raw): unknown          upgrades older level JSON to the current version (v1 → v2: road ends from the
//                                         outermost anchors, goal 1 m past the far end, stars from the budget)
//     validateLevel(raw): string[]        errors for current-version JSON, each "<path>: <message>", e.g.
//                                         "anchors[1].type: unknown value 'clay'"; empty when valid
//     loadLevel(raw): LevelSpec           migrate, validate (throws LevelError listing the errors), and fill in defaults
//   Level v2 adds: road { start, end } (where the approach roads meet the gap; each on the terrain), goal { x } (≥ road.end.x),
//     stars { two, three } (cost thresholds, three ≤ two ≤ budget), pierSlots? [{ id, x, y, bottomY, cost }],
//     objectives? [{ type, ... }] (extra objectives), reference? (a design that passes the level).
//   src/levels/index.ts: LEVELS (LevelSpec[], in order) and BUNDLED_LEVEL_JSON (the raw JSON of each, same order),
//     imported into the bundle (no fetch).
//   Designs gain piers?: string[] (bought pier slot IDs). Editor: buyPier(id), sellPier(id) (EditResult, undoable);
//     cost() includes bought piers; a bought pier is an anchor (id = slot id, at its x, y; rock, pin) for snapping,
//     members and modelFromDesign. Selling removes members attached to the pier in the same step.
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseDesign, serializeDesign } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import { LEVEL_SCHEMA_VERSION, loadLevel, migrateLevel, validateLevel } from '../../../src/core/level-schema';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { modelFromDesign } from '../../../src/physics/static/analyse';
import { REPO_ROOT } from '../../support/repo';
import { starterLevelsOf } from '../../support/level-ids';

const fixture = (name: string) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels', name), 'utf8'));
const KING_POST = fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/designs/m4-king-post.json'), 'utf8');

afterEach(() => vi.unstubAllGlobals());

describe('AC-M6-01: the level schema', () => {
  it('AC-M6-01: every bundled level passes the schema', async () => {
    const { BUNDLED_LEVEL_JSON, LEVELS } = await import('../../../src/levels');
    expect(BUNDLED_LEVEL_JSON.length).toBeGreaterThanOrEqual(3);
    expect(LEVELS).toHaveLength(BUNDLED_LEVEL_JSON.length);
    for (const raw of BUNDLED_LEVEL_JSON) expect(validateLevel(migrateLevel(raw)), (raw as { id: string }).id).toEqual([]);
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
  });

  it('AC-M6-01: the valid fixture passes', () => {
    expect(validateLevel(fixture('m6-valid.json'))).toEqual([]);
  });

  // Level JSON as plain data, so the cases below can spoil any field.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const invalid: [string, (l: Record<string, any>) => void, RegExp][] = [
    ['an unknown anchor type', (l) => (l.anchors[1].type = 'clay'), /^anchors\[1\]\.type: unknown value 'clay'$/],
    ['a soil anchor without a capacity', (l) => (l.anchors[0] = { ...l.anchors[0], type: 'soil' }), /^anchors\[0\]\.capacity: /],
    ['a negative budget', (l) => (l.budget = -5), /^budget: /],
    ['an unknown material', (l) => (l.materials = ['road', 'gold']), /^materials\[1\]: unknown value 'gold'$/],
    ['an unknown vehicle', (l) => (l.vehicles = ['bus']), /^vehicles\[0\]: unknown value 'bus'$/],
    ['a road end off the terrain', (l) => (l.road.end = { x: 9, y: 0 }), /^road\.end: /],
    ['a goal before the road end', (l) => (l.goal = { x: 10 }), /^goal\.x: /],
    ['star thresholds out of order', (l) => (l.stars = { two: 3000, three: 3500 }), /^stars\.three: /],
    ['a ★★ threshold over the budget', (l) => (l.stars = { two: 7000, three: 3000 }), /^stars\.two: /],
    ['a pier slot without a cost', (l) => delete l.pierSlots[0].cost, /^pierSlots\[0\]\.cost: /],
    ['an unknown objective', (l) => (l.objectives = [{ type: 'NoSuchObjective' }]), /^objectives\[0\]\.type: unknown objective 'NoSuchObjective'$/],
    ['a missing road', (l) => delete l.road, /^road: /],
  ];
  for (const [what, spoil, message] of invalid) {
    it(`AC-M6-01: rejects ${what}, naming the field`, () => {
      const l = fixture('m6-valid.json');
      spoil(l);
      const errors = validateLevel(l);
      expect(errors.some((e) => message.test(e)), errors.join(' | ')).toBe(true);
      expect(() => loadLevel(l)).toThrow(errors[0]);
    });
  }
});

describe('AC-M6-02: upgrading older levels', () => {
  it('AC-M6-02: a version 1 level is upgraded to the current version, and the upgraded copy passes', () => {
    const old = fixture('m4-analysis.json');
    expect(old.schemaVersion).toBe(1);
    const up = migrateLevel(old) as { schemaVersion: number; road: unknown; goal: { x: number }; stars: { two: number; three: number }; budget: number };
    expect(up.schemaVersion).toBe(LEVEL_SCHEMA_VERSION);
    expect(validateLevel(up)).toEqual([]);
    expect(up.road).toEqual({ start: { x: 0, y: 0 }, end: { x: 4, y: 0 } });
    expect(up.goal.x).toBeGreaterThanOrEqual(4);
    expect(up.stars.three).toBeLessThanOrEqual(up.stars.two);
    expect(up.stars.two).toBeLessThanOrEqual(up.budget);
    expect(old.schemaVersion, 'the original is left alone').toBe(1);
    expect(loadLevel(old).id).toBe('m4-analysis');
  });
});

describe('AC-M6-03: levels are in the bundle', () => {
  it('AC-M6-03: loading the levels and starting a level makes no fetch or XMLHttpRequest calls', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', (...args: unknown[]) => {
      calls.push(`fetch ${String(args[0])}`);
      throw new Error('no network');
    });
    vi.stubGlobal(
      'XMLHttpRequest',
      class {
        open(...args: unknown[]) {
          calls.push(`xhr ${String(args[1])}`);
        }
      },
    );
    vi.resetModules();
    const { LEVELS } = await import('../../../src/levels');
    const { Game } = await import('../../../src/game');
    const game = new Game(LEVELS[0]);
    game.loadLevel(LEVELS[1]);
    expect(game.level.id).toBe(LEVELS[1].id);
    expect(calls).toEqual([]);
  });
});

describe('AC-M6-04: pier slots', () => {
  const setup = () => new Editor(loadLevel(fixture('m6-valid.json')));

  it('AC-M6-04: buying adds its cost and a fixed anchor; selling removes both; both can be undone', () => {
    const e = setup();
    expect(e.cost()).toBe(0);
    expect(e.snapTargets().some((t) => t.id === 'P1')).toBe(false);
    expect(e.buyPier('P1').ok).toBe(true);
    expect(e.cost()).toBe(1500);
    expect(e.design.piers).toEqual(['P1']);
    expect(e.snapTargets().find((t) => t.id === 'P1')).toMatchObject({ x: 6, y: -2, anchor: true });
    const model = modelFromDesign(e.level, e.design);
    expect(model.supports.find((s) => s.node === 'P1')).toMatchObject({ x: true, y: true });

    expect(e.addMember({ x: 6, y: -2 }, { x: 6, y: 0 }, 'wood').ok).toBe(true);
    expect(e.design.members[0].a === 'P1' || e.design.members[0].b === 'P1').toBe(true);
    expect(e.sellPier('P1').ok).toBe(true);
    expect(e.cost()).toBe(0);
    expect(e.design.piers ?? []).toEqual([]);
    expect(e.design.members, 'members on the pier go with it').toHaveLength(0);
    e.undo();
    expect(e.design.piers).toEqual(['P1']);
    expect(e.design.members).toHaveLength(1);
    e.undo();
    e.undo();
    expect(e.design.piers ?? []).toEqual([]);
    expect(e.cost()).toBe(0);
  });

  it('AC-M6-04: before it is bought, members can’t attach to the pier', () => {
    const e = setup();
    e.addMember({ x: 6, y: -2 }, { x: 6, y: 0 }, 'wood');
    const m = e.design.members[0];
    expect([m.a, m.b]).not.toContain('P1');
    expect(e.buyPier('NOPE').ok).toBe(false);
  });

  it('AC-M6-04: a bought pier survives saving and loading the design', () => {
    const e = setup();
    e.buyPier('P1');
    const json = serializeDesign(e.design);
    const back = parseDesign(json, { anchorIds: ['A1', 'A2', 'P1'] });
    expect(back.piers).toEqual(['P1']);
  });
});

describe('AC-M6-05: anchor types reach the simulation', () => {
  it('AC-M6-05: soil anchors keep their type and capacity, and pull out in the simulation; rock does not', () => {
    const soil = loadLevel(fixture('m6-soil.json'));
    const design = parseDesign(KING_POST, { anchorIds: ['A1', 'A2'] });
    const model = modelFromDesign(soil, design);
    expect(model.supports.map((s) => [s.node, s.type, s.capacity])).toEqual([
      ['A1', 'soil', 5],
      ['A2', 'soil', 5],
    ]);
    const result = createSimulation(soil, design).runUntilDone(30);
    expect(result.broken.some((b) => b.mode === 'anchor_pullout')).toBe(true);

    const rock = loadLevel({ ...fixture('m6-soil.json'), anchors: fixture('m6-soil.json').anchors.map((a: object) => ({ ...a, type: 'rock', capacity: undefined })) });
    expect(createSimulation(rock, design).runUntilDone(30).broken.some((b) => b.mode === 'anchor_pullout')).toBe(false);
  });
});

describe('AC-M6-19: levels say where the road meets the banks', () => {
  it('AC-M6-19: the simulation uses the level’s road ends, not the outermost anchors', () => {
    const l = fixture('m6-valid.json');
    l.anchors.push({ id: 'A0', x: -1, y: -3, type: 'rock' }); // further left than the road
    const level = loadLevel(l);
    const design = parseDesign(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/designs/balance-warren.json'), 'utf8'), { anchorIds: ['A1', 'A2', 'A0'] });
    const sim = createSimulation(level, design);
    expect(sim.vehicles[0].frontX, 'starts 1 m before road.start').toBeCloseTo(-1, 9);
  });

  it('AC-M6-19: the vehicle finishes at the goal flag', () => {
    const design = parseDesign(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/designs/balance-warren.json'), 'utf8'), { anchorIds: ['A1', 'A2'] });
    const steel = { ...design, members: design.members.map((m) => (m.material === 'wood' ? { ...m, material: 'steel' as const } : m)) };
    const near = createSimulation(loadLevel({ ...fixture('m6-valid.json'), goal: { x: 13 } }), steel).runUntilDone(60);
    const far = createSimulation(loadLevel({ ...fixture('m6-valid.json'), goal: { x: 16 } }), steel).runUntilDone(60);
    expect(near.outcome).toBe('win');
    expect(far.outcome).toBe('win');
    expect(far.duration - near.duration).toBeCloseTo(1, 1); // 3 m further at 3 m/s
  });
});

describe('AC-M6-20: three starter levels', () => {
  it('AC-M6-20: rock with a car, soft soil with a truck, a river with a pier slot and a truck', async () => {
    const { LEVELS } = await import('../../../src/levels');
    const [l1, l2, l3] = starterLevelsOf(LEVELS); // by ID (M11 decision 1)
    expect(l1.anchors.every((a) => a.type === 'rock')).toBe(true);
    expect(l1.vehicles).toEqual(['car']);
    expect(l2.anchors.some((a) => a.type === 'soil')).toBe(true);
    expect(l2.vehicles).toEqual(['truck']);
    expect(l3.pierSlots?.length ?? 0).toBeGreaterThanOrEqual(1);
    expect(l3.vehicles).toEqual(['truck']);
    for (const l of [l1, l2, l3]) {
      expect(l.stars.three).toBeLessThanOrEqual(l.stars.two);
      expect(l.stars.two).toBeLessThanOrEqual(l.budget);
      expect(l.vehicleChoice ?? false).toBe(false);
    }
  });

  it('AC-M6-20: each starter level’s reference design passes it, under budget', async () => {
    const { LEVELS } = await import('../../../src/levels');
    for (const level of starterLevelsOf(LEVELS)) {
      expect(level.reference, `${level.id} has a reference design`).toBeTruthy();
      const editor = new Editor(level);
      editor.loadDesign(JSON.stringify(level.reference));
      expect(editor.cost(), `${level.id} cost`).toBeLessThanOrEqual(level.budget);
      const result = createSimulation(level, editor.design).runUntilDone(120);
      expect(result, level.id).toMatchObject({ outcome: 'win', broken: [] });
    }
  });
});
