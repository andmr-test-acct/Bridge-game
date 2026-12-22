// M19a acceptance, slice 1: Lay road (AC-M19-05). Logic only; the button is slice 2 (AC-M19-06).
//
// Contract (docs/acceptance/M19-usability.md, AC-M19-05; tests/acceptance/m19/support/slice1-lay-road.ts):
//   src/core/editor.ts  `Editor.canLayRoad` (getter, boolean) and `Editor.layRoad(): EditResult`.
//   The road runs from the level's A1 to its A2 (both at y = 0) in n equal Road members, n the smallest count whose pieces
//   are at most Road's maxLength (2.0 m). One undo step. All or nothing.
import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import { DEFAULT_LEVEL, type LevelSpec } from '../../../src/core/level';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import type { Design } from '../../../src/core/design';
import { MATERIALS } from '../../../src/core/materials';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { byId, FIRST_CROSSING, RIVER_CROSSING } from '../../support/level-ids';
import { roadEditor, type RoadEditor } from './support/slice1-lay-road';

const levelOf = (id: string): LevelSpec => (id === 'sandbox' ? DEFAULT_LEVEL : byId(ALL_LEVELS, id));
const fresh = (id: string): RoadEditor => roadEditor(new Editor(levelOf(id)));

/** Gap (m) and the number of pieces, from AC-M19-05 and the criteria's "What we checked". */
const ROADS: [id: string, gap: number, pieces: number][] = [
  ['first-crossing', 8, 4],
  ['wider-gap', 12, 6],
  ['stronger-stuff', 14, 7],
  ['soft-ground', 8, 4],
  ['river-crossing', 16, 8],
  ['marsh', 16, 8],
  ['cable-stays', 16, 8],
  ['heavy-river', 20, 10],
  ['the-canyon', 24, 12],
  ['last-crossing', 28, 14],
  ['sandbox', 12, 6],
];

interface RawLevel {
  anchors: { id: string; x: number }[];
  buildArea: { maxX: number };
  road: { end: { x: number } };
  goal: { x: number };
  terrain: { banks: { polygon: { x: number }[] }[] };
  materials: string[];
}

/** First crossing's JSON without what depends on its own gap and materials (reference, calibration, hints, why). */
function strippedFirstCrossing(): RawLevel {
  const raw = structuredClone(byId(BUNDLED_LEVEL_JSON, FIRST_CROSSING)) as unknown as Record<string, unknown>;
  for (const k of ['reference', 'calibration', 'hints', 'why']) delete raw[k];
  return raw as unknown as RawLevel;
}

/** The road members as [left x, right x] pairs in order along the road, with their ends checked to be at y = 0. */
function pieces(e: Editor): [number, number][] {
  const pos = e.positions();
  return e.design.members
    .filter((m) => m.material === 'road')
    .map((m) => {
      const a = pos.get(m.a)!;
      const b = pos.get(m.b)!;
      expect(a.y, `${m.id} lies on the road`).toBeCloseTo(0, 9);
      expect(b.y, `${m.id} lies on the road`).toBeCloseTo(0, 9);
      return [Math.min(a.x, b.x), Math.max(a.x, b.x)] as [number, number];
    })
    .sort((p, q) => p[0] - q[0]);
}

/** n equal pieces from x = 0 to x = gap, end to end, none longer than Road's limit (checked here, not by the probe). */
function expectRoad(e: Editor, gap: number, n: number) {
  const got = pieces(e);
  expect(got, 'piece count').toHaveLength(n);
  got.forEach(([a, b], i) => {
    expect(a, `piece ${i} starts`).toBeCloseTo((gap * i) / n, 9);
    expect(b, `piece ${i} ends`).toBeCloseTo((gap * (i + 1)) / n, 9);
    expect(b - a, `piece ${i} is at most 2.0 m`).toBeLessThanOrEqual(2.0 + 1e-9);
  });
}

const jointsAt = (e: Editor, x: number, y: number) => e.design.joints.filter((j) => Math.abs(j.x - x) < 1e-9 && Math.abs(j.y - y) < 1e-9);
const usedIds = (d: Design) => d.members.flatMap((m) => [m.a, m.b]);

describe('AC-M19-05: the pieces', () => {
  it('AC-M19-05: fixture check: every main level and the sandbox are listed, Road is limited to 2.0 m, and the gaps are as stated', () => {
    expect(MATERIALS.road.maxLength).toBe(2.0);
    const main = ALL_LEVELS.filter((l) => l.pack !== 'world').map((l) => l.id);
    for (const id of main) expect(ROADS.map((r) => r[0]), id).toContain(id);
    for (const [id, gap] of ROADS) {
      const level = levelOf(id);
      const a = level.anchors.find((q) => q.id === 'A1')!;
      const b = level.anchors.find((q) => q.id === 'A2')!;
      expect([a.x, a.y, b.x, b.y], id).toEqual([0, 0, gap, 0]);
    }
  });

  it.each(ROADS)('AC-M19-05: %s: %d m is laid as %d Road members of at most 2.0 m, between A1 and A2', (id, gap, n) => {
    const e = fresh(id);
    expect(e.canLayRoad, 'offered on a new design').toBe(true);
    expect(e.layRoad()).toMatchObject({ ok: true, changed: true });
    expect(e.design.members.every((m) => m.material === 'road')).toBe(true);
    expectRoad(e, gap, n);
    expect(usedIds(e.design).filter((x) => x === 'A1'), 'the start joins A1').toHaveLength(1);
    expect(usedIds(e.design).filter((x) => x === 'A2'), 'the end joins A2').toHaveLength(1);
    expect(e.design.joints, 'one free joint between each pair of pieces').toHaveLength(n - 1);
  });

  it.each([
    [9, 5],
    [7, 4],
  ])('AC-M19-05: a %d m gap, which 2.0 m doesn’t divide, gets %d equal pieces', (gap, n) => {
    const raw = strippedFirstCrossing();
    for (const a of raw.anchors) if (a.id === 'A2' || a.id === 'A4') a.x = gap;
    raw.buildArea.maxX = gap + 1;
    raw.road.end.x = gap;
    raw.goal.x = gap + 1;
    for (const p of raw.terrain.banks[1].polygon) p.x += gap - 8;
    expect(validateLevel(raw), 'fixture check: the changed level is valid').toEqual([]);
    const e = roadEditor(new Editor(loadLevel(raw)));
    expect(e.layRoad()).toMatchObject({ ok: true });
    expectRoad(e, gap, n);
  });
});

describe('AC-M19-05: joints', () => {
  it('AC-M19-05: a joint you already have on the road is reused', () => {
    const e = fresh(FIRST_CROSSING);
    expect(e.addMember({ x: 3, y: -1.5 }, { x: 4, y: 0 }, 'wood').ok).toBe(true);
    const [joint] = jointsAt(e, 4, 0);
    expect(joint, 'fixture check: your joint at (4, 0)').toBeDefined();
    expect(e.layRoad()).toMatchObject({ ok: true });
    expect(jointsAt(e, 4, 0).map((j) => j.id), 'still the one joint').toEqual([joint.id]);
    expect(usedIds(e.design).filter((x) => x === joint.id), 'your wood and two road pieces').toHaveLength(3);
  });

  it('AC-M19-05: River crossing with P1 bought: the road joins P1’s anchor at (8, 0), with no free joint there', () => {
    const e = fresh(RIVER_CROSSING);
    expect(e.buyPier('P1').ok).toBe(true);
    expect(e.layRoad()).toMatchObject({ ok: true });
    expect(jointsAt(e, 8, 0)).toEqual([]);
    expect(usedIds(e.design).filter((x) => x === 'P1')).toHaveLength(2);
    expectRoad(e, 16, 8);
  });

  it('AC-M19-05: River crossing with no pier bought: (8, 0) is a free joint, which attaches when you buy P1', () => {
    const e = fresh(RIVER_CROSSING);
    expect(e.layRoad()).toMatchObject({ ok: true });
    const [joint] = jointsAt(e, 8, 0);
    expect(joint, 'a free joint at (8, 0)').toBeDefined();
    expect(usedIds(e.design).filter((x) => x === joint.id)).toHaveLength(2);
    expect(e.buyPier('P1').ok).toBe(true);
    expect(jointsAt(e, 8, 0)).toEqual([]);
    expect(usedIds(e.design).filter((x) => x === 'P1')).toHaveLength(2);
  });
});

describe('AC-M19-05: one undo step, all or nothing', () => {
  it('AC-M19-05: one undo removes every piece and one redo puts them back, IDs and all', () => {
    const e = fresh(FIRST_CROSSING);
    const before = e.design;
    expect(e.layRoad()).toMatchObject({ ok: true });
    const after = e.design;
    expect(after.members, 'fixture check: something was laid').toHaveLength(4);
    expect(e.undo()).toBe(true);
    expect(e.design).toEqual(before);
    expect(e.canUndo, 'it was one step').toBe(false);
    expect(e.redo()).toBe(true);
    expect(e.design).toEqual(after);
    expect(e.canRedo).toBe(false);
  });

  it('AC-M19-05: with other pieces already there, one undo returns exactly to them', () => {
    const e = fresh(FIRST_CROSSING);
    expect(e.addMember({ x: 0, y: -2 }, { x: 1.5, y: -1 }, 'wood').ok).toBe(true);
    const before = e.design;
    expect(e.layRoad()).toMatchObject({ ok: true });
    expect(e.undo()).toBe(true);
    expect(e.design).toEqual(before);
  });

  it('AC-M19-05: a member in the way (wood already joining (4, 0) and (6, 0)) blocks the whole road, and the result says why', () => {
    const e = fresh(FIRST_CROSSING);
    expect(e.addMember({ x: 4, y: 0 }, { x: 6, y: 0 }, 'wood').ok).toBe(true);
    expect(e.validateMember({ x: 4, y: 0 }, { x: 6, y: 0 }, 'road').ok, 'fixture check: that road piece really is refused').toBe(false);
    expect(e.validateMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road').ok, 'fixture check: the pieces before it are fine').toBe(true);
    const before = e.design;
    const r = e.layRoad();
    expect(r.ok).toBe(false);
    expect(r.reason, 'says why').toBeTruthy();
    expect(e.design, 'nothing is added').toEqual(before);
    expect(e.undo()).toBe(true);
    expect(e.design.members, 'the only undo step was your wood').toEqual([]);
    expect(e.canUndo).toBe(false);
  });
});

describe('AC-M19-05: when it isn’t offered', () => {
  const refusesToLay = (e: RoadEditor) => {
    const before = e.design;
    const couldUndo = e.canUndo;
    expect(e.canLayRoad).toBe(false);
    expect(e.layRoad().changed).not.toBe(true);
    expect(e.design).toEqual(before);
    expect(e.canUndo).toBe(couldUndo);
  };

  it.each(['stone-arch', 'stone-viaduct'])('AC-M19-05: the world-pack level %s', (id) => {
    const level = levelOf(id);
    expect(level.pack, 'fixture check').toBe('world');
    expect(level.materials, 'fixture check: Road is allowed there, so only the pack rules it out').toContain('road');
    expect(fresh(FIRST_CROSSING).canLayRoad, 'it is offered on a main level').toBe(true);
    refusesToLay(fresh(id));
  });

  it('AC-M19-05: a level without Road in its materials', () => {
    const raw = strippedFirstCrossing();
    raw.materials = ['wood'];
    expect(validateLevel(raw), 'fixture check: the changed level is valid').toEqual([]);
    refusesToLay(roadEditor(new Editor(loadLevel(raw))));
  });

  it('AC-M19-05: any Road member on the design, even one off the road line; Undo and “Clear everything” offer it again', () => {
    const e = fresh(FIRST_CROSSING);
    expect(e.canLayRoad).toBe(true);
    expect(e.addMember({ x: 2, y: 1 }, { x: 3, y: 1 }, 'road').ok).toBe(true);
    refusesToLay(e);
    e.undo();
    expect(e.canLayRoad, 'after Undo').toBe(true);
    expect(e.layRoad()).toMatchObject({ ok: true });
    refusesToLay(e);
    expect(e.addMember({ x: 0, y: -2 }, { x: 1.5, y: -1 }, 'wood').ok).toBe(true);
    expect(e.clear({ keepRoad: true }).changed, 'fixture check: the wood was cleared').toBe(true);
    refusesToLay(e);
    expect(e.clear({ keepRoad: false }).changed).toBe(true);
    expect(e.canLayRoad, 'after Clear everything').toBe(true);
  });
});

describe('AC-M19-05: cost, mirror and data', () => {
  it.each([
    [FIRST_CROSSING, 800],
    [RIVER_CROSSING, 1600],
  ])('AC-M19-05: %s costs %d dollars more (the probed road-only cost)', (id, dollars) => {
    const e = fresh(id);
    const start = e.cost();
    expect(e.layRoad()).toMatchObject({ ok: true });
    expect(e.cost() - start).toBe(dollars);
  });

  it('AC-M19-05: the mirror tool makes no difference, and stays on', () => {
    const plain = fresh(FIRST_CROSSING);
    const mirrored = fresh(FIRST_CROSSING);
    mirrored.mirror = true;
    expect(plain.layRoad()).toMatchObject({ ok: true });
    expect(mirrored.layRoad()).toMatchObject({ ok: true });
    expect(mirrored.design).toEqual(plain.design);
    expect(mirrored.cost()).toBe(800);
    expect(mirrored.mirror).toBe(true);
  });

  it('AC-M19-05: a laid road is ordinary pieces: it saves and reloads as hand-placed ones do, and the level is untouched', () => {
    const level = structuredClone(levelOf(FIRST_CROSSING));
    const laid = roadEditor(new Editor(level));
    expect(laid.layRoad()).toMatchObject({ ok: true });
    expect(level, 'no level, reference or calibration change').toEqual(levelOf(FIRST_CROSSING));

    const hand = new Editor(level);
    for (let x = 0; x < 8; x += 2) expect(hand.addMember({ x, y: 0 }, { x: x + 2, y: 0 }, 'road').ok).toBe(true);
    const shape = (d: Design) => [Object.keys(d).sort(), Object.keys(d.members[0] ?? {}).sort(), Object.keys(d.joints[0] ?? {}).sort()];
    expect(shape(laid.design), 'no new fields').toEqual(shape(hand.design));
    expect(laid.cost()).toBe(hand.cost());

    const reloaded = new Editor(level);
    reloaded.loadDesign(laid.toJSON());
    expect(reloaded.design).toEqual(laid.design);
    expect(reloaded.cost()).toBe(800);
  });
});
