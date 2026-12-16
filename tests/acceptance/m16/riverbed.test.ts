// M16a acceptance: the riverbed is a line of points, and each slot stands on it (AC-M16-02).
//
// Contract (docs/acceptance/M16-pier-placement.md, AC-M16-02 and Conventions):
//   Level JSON (schema 2, unchanged): an optional "riverbed": { "points": [{ "x": 0, "y": -5.4 }, …] }, a straight line
//   between points. On a level with a riverbed a slot leaves out `bottomY` and may leave out `cost`; without one, both
//   stay required. validateLevel's errors, word for word (i = index):
//     riverbed: must be an object with a list of points, { "points": [{ "x": …, "y": … }, …] }
//     riverbed.points: must have at least 2 points
//     riverbed.points[i]: must be a point with x and y
//     riverbed.points[i].x: must be to the right of the point before it
//     riverbed.points[0]: (x, y) is not on a bank's outline          (and the same for the last point; within 1 cm)
//     pierSlots[i].x: 20 is not over the riverbed (x from 0 to 16)
//     pierSlots[i].bottomY: leave this out on a level with a riverbed: the riverbed sets where the pier stands
//     pierSlots[i].y: must be above the riverbed (-8.4 at x = 8)
//   loadLevel: a slot's bottomY is the bed's height at its x (interpolated), `water` = floor line − bed (to 0.01).
//   src/render/scenery.ts floorOf(level, mood) on a level with a riverbed: lineY as AC-M14-20 (4.4 m below the road),
//     y = the bed's lowest point, depth = lineY − y, lowered = false, and Floor.riverbed = the points (null without one).
//     A level without a riverbed gets exactly today's floor (riverbed null).
//   validate-levels' scenery note: "scenery: mood river-morning; floor 8.4 m below the road (river, a riverbed with up to
//     4 m of water); bank 1: rock; bank 2: rock", and no `floor-lowered` warning.
import { describe, expect, it } from 'vitest';
import type { LevelSpec, PierSlot } from '../../../src/core/level';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { MOODS, moodOf } from '../../../src/core/moods';
import { LEVELS } from '../../../src/levels';
import { floorOf } from '../../../src/render/scenery';
import { validateLevelFully } from '../../../src/validation/validate';
import { byId } from '../../support/level-ids';
import { bedLevel, bedRaw, beforeLevel, RIVERS, readFixture, type RiverId } from './support/m16';

type Raw = Record<string, unknown> & { riverbed?: unknown; pierSlots: Record<string, unknown>[] };
const raw = (id: RiverId = 'river-crossing') => bedRaw(id) as Raw;
const edit = (f: (r: Raw) => void, id: RiverId = 'river-crossing') => {
  const r = raw(id);
  f(r);
  return validateLevel(r);
};
const floor = (l: LevelSpec) => floorOf(l, MOODS[moodOf(l).id]);

describe('AC-M16-02: validateLevel checks the riverbed, word for word', () => {
  it('AC-M16-02: (fixture check) both draft rivers are valid as they stand', () => {
    for (const id of RIVERS) expect(validateLevel(bedRaw(id)), id).toEqual([]);
  });

  it('AC-M16-02: riverbed must be an object with a list of points', () => {
    const msg = 'riverbed: must be an object with a list of points, { "points": [{ "x": …, "y": … }, …] }';
    expect(edit((r) => (r.riverbed = 'deep'))).toContain(msg);
    expect(edit((r) => (r.riverbed = {}))).toContain(msg);
    expect(edit((r) => (r.riverbed = { points: 3 }))).toContain(msg);
  });

  it('AC-M16-02: at least 2 points', () => {
    expect(edit((r) => (r.riverbed = { points: [{ x: 0, y: -5.4 }] }))).toContain('riverbed.points: must have at least 2 points');
  });

  it('AC-M16-02: each point has an x and a y', () => {
    const e = edit((r) => (r.riverbed = { points: [{ x: 0, y: -5.4 }, { x: 4 }, { x: 16, y: -5.4 }] }));
    expect(e).toContain('riverbed.points[1]: must be a point with x and y');
  });

  it('AC-M16-02: each x is to the right of the one before (equal is not)', () => {
    const pts = (xs: number[]) => ({ points: xs.map((x, i) => ({ x, y: i === 0 || i === xs.length - 1 ? -5.4 : -6 })) });
    expect(edit((r) => (r.riverbed = pts([0, 4, 4, 16])))).toContain('riverbed.points[2].x: must be to the right of the point before it');
    expect(edit((r) => (r.riverbed = pts([0, 8, 4, 16])))).toContain('riverbed.points[2].x: must be to the right of the point before it');
    expect(edit((r) => (r.riverbed = pts([0, 4, 8, 16]))), 'fixture check: an increasing line is fine').toEqual([]);
  });

  it('AC-M16-02: the first and last points are on a bank\'s outline', () => {
    const bed = (first: number, lastY: number) => ({ points: [{ x: first, y: -5.4 }, { x: 4, y: -5.9 }, { x: 8, y: -8.4 }, { x: 12, y: -5.9 }, { x: 16, y: lastY }] });
    expect(edit((r) => (r.riverbed = bed(1, -5.4)))).toContain("riverbed.points[0]: (x, y) is not on a bank's outline");
    expect(edit((r) => (r.riverbed = bed(0, -7)))).not.toContain("riverbed.points[0]: (x, y) is not on a bank's outline");
    // A bank's right bank spans y from 0 to -6 at x = 16; a last point at -7 is below the outline.
    expect(edit((r) => (r.riverbed = bed(0, -7)))).toContain("riverbed.points[4]: (x, y) is not on a bank's outline");
    expect(edit((r) => (r.riverbed = bed(0.005, -5.4))), 'within 1 cm').toEqual([]);
    expect(edit((r) => (r.riverbed = bed(0.05, -5.4))), '5 cm away').toContain("riverbed.points[0]: (x, y) is not on a bank's outline");
  });

  it('AC-M16-02: a slot must be over the riverbed', () => {
    expect(edit((r) => (r.pierSlots[1].x = 20))).toContain('pierSlots[1].x: 20 is not over the riverbed (x from 0 to 16)');
  });

  it('AC-M16-02: a slot on a level with a riverbed leaves bottomY out', () => {
    expect(edit((r) => (r.pierSlots[2].bottomY = -5.9))).toContain('pierSlots[2].bottomY: leave this out on a level with a riverbed: the riverbed sets where the pier stands');
  });

  it('AC-M16-02: a slot\'s top must be above the riverbed', () => {
    expect(edit((r) => (r.pierSlots[0].y = -9))).toContain('pierSlots[0].y: must be above the riverbed (-8.4 at x = 8)');
  });

  it('AC-M16-02: without a riverbed, bottomY and cost stay required, with today\'s messages', () => {
    const before = readFixture<Raw>('before/river-crossing.json');
    expect(validateLevel(before), 'fixture check: today\'s level is valid').toEqual([]);
    delete before.pierSlots[0].bottomY;
    delete before.pierSlots[0].cost;
    const e = validateLevel(before);
    expect(e).toContain('pierSlots[0].bottomY: must be a number below y');
    expect(e).toContain('pierSlots[0].cost: must be a cost ≥ 0');
  });
});

describe('AC-M16-02: each slot stands on the bed', () => {
  it('AC-M16-02: River crossing: P1 −8.4, P2 and P3 −5.9; Heavy river: −8.4, −5.4, −6.9, −6.9, −5.4', () => {
    expect((bedLevel('river-crossing').pierSlots as PierSlot[]).map((s) => s.bottomY)).toEqual([-8.4, -5.9, -5.9]);
    expect((bedLevel('heavy-river').pierSlots as PierSlot[]).map((s) => s.bottomY)).toEqual([-8.4, -5.4, -6.9, -6.9, -5.4]);
  });

  it('AC-M16-02: a slot between two points is interpolated: x = 6 on River crossing\'s bed gets −7.15, 2.75 m of water and $2,800', () => {
    const r = raw();
    r.pierSlots.push({ id: 'P4', x: 6, y: 0 });
    const s = (loadLevel(r) as LevelSpec).pierSlots!.find((p) => p.id === 'P4') as PierSlot & { water: number };
    expect(s.bottomY).toBeCloseTo(-7.15, 9);
    expect(s.water).toBeCloseTo(2.75, 9);
    expect(s.cost).toBe(2800);
  });
});

describe('AC-M16-02: the floor', () => {
  it('AC-M16-02: on a level with a riverbed the line is 4.4 m and the bed 8.4 m below the road, not lowered, and Floor.riverbed is the points', () => {
    for (const id of RIVERS) {
      const level = bedLevel(id);
      const f = floor(level) as ReturnType<typeof floor> & { riverbed: { x: number; y: number }[] | null };
      expect(f.lineY, `${id} line`).toBeCloseTo(-4.4, 9);
      expect(f.y, `${id} bed`).toBeCloseTo(-8.4, 9);
      expect(f.depth, `${id} depth`).toBeCloseTo(4, 9);
      expect(f.lowered, `${id}: no floor-lowered`).toBe(false);
      expect(f.riverbed, id).toEqual((bedRaw(id) as { riverbed: { points: unknown } }).riverbed.points);
    }
  });

  it('AC-M16-02: a level without a riverbed gets exactly today\'s floor (the frozen rivers: 6 m below the road), and riverbed is null', () => {
    for (const id of RIVERS) {
      const f = floor(beforeLevel(id)) as ReturnType<typeof floor> & { riverbed: unknown };
      expect(f.lineY, id).toBeCloseTo(-4.4, 9);
      expect(f.y, id).toBeCloseTo(-6, 9);
      expect(f.lowered, id).toBe(false);
      expect(f.riverbed, id).toBeNull();
    }
    const first = floor(byId(LEVELS, 'first-crossing')) as ReturnType<typeof floor> & { riverbed: unknown };
    expect(first.riverbed).toBeNull();
  });
});

describe('AC-M16-02: validate-levels\' scenery note', () => {
  // The reference, hints and why aren't needed here (and would make the run slow), so they're taken out.
  const report = (id: RiverId) => {
    const r = bedRaw(id);
    // Revised 2026-12-16 (M16a build; the user agreed): the hints and why go too, as the comment says; without the reference they fail the schema step and the note never comes.
    delete r.reference;
    delete r.hints;
    delete r.why;
    return validateLevelFully(r, { index: 1 });
  };

  it('AC-M16-02: River crossing: the note names the bed and its deepest water; there is no floor-lowered warning', () => {
    const rep = report('river-crossing');
    expect(rep.checks[0], 'fixture check: the schema passes').toMatchObject({ name: 'schema', status: 'pass' });
    const note = rep.checks.find((c) => c.name === 'scenery' && c.status === 'info');
    expect(note?.message).toBe('scenery: mood river-morning; floor 8.4 m below the road (river, a riverbed with up to 4 m of water); bank 1: rock; bank 2: rock');
    expect(rep.checks.filter((c) => c.code === 'floor-lowered')).toEqual([]);
  });

  it('AC-M16-02: Heavy river: the same wording with its mood, and no floor-lowered warning', () => {
    const rep = report('heavy-river');
    const note = rep.checks.find((c) => c.name === 'scenery' && c.status === 'info');
    expect(note?.message).toMatch(/^scenery: mood river-dusk; floor 8\.4 m below the road \(river, a riverbed with up to 4 m of water\); bank 1: /);
    expect(rep.checks.filter((c) => c.code === 'floor-lowered')).toEqual([]);
  });
});
