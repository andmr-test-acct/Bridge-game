// M16a play-test fix (added 2026-12-16, the user): AC-M16-16, "Clear the structure (keep the road)" sells the bought piers
// too, and keeps only the road. Revises AC-M13-10 (which kept the piers, M13 decision 2).
//
// Contract (docs/acceptance/M16-pier-placement.md, AC-M16-16):
//   Editor.clear({ keepRoad: true }), as one undo step: removes every member that isn't road, sells every bought pier, and
//   removes the joints left with no member. A kept road member that ended on a pier's top ends instead at a free joint at
//   the same point (a new joint ID), so the road stays whole; buying the pier again attaches it (AC-M13-08).
//   Editor.hasStructure (which enables the dialog's "Clear the structure" button) is true when the design has a member
//   that isn't road, or a bought pier.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import type { LevelSpec } from '../../../src/core/level';
import { LEVELS } from '../../../src/levels';
import { byId } from '../../support/level-ids';

const river = () => byId(LEVELS, 'river-crossing') as LevelSpec;
const json = (e: Editor): Design => JSON.parse(JSON.stringify(e.design)) as Design;
const placeOf = (d: Design, level: LevelSpec, id: string) => [...level.anchors, ...(level.pierSlots ?? []), ...d.joints].find((p) => p.id === id)!;
const ends = (d: Design, level: LevelSpec) =>
  d.members.map((m) => {
    const a = placeOf(d, level, m.a);
    const b = placeOf(d, level, m.b);
    return [m.id, a.x, a.y, b.x, b.y];
  });

describe('AC-M16-16: Clear the structure sells the piers and keeps only the road', () => {
  it('AC-M16-16: on River crossing\'s reference: only road members are left, no pier, and the road runs where it did', () => {
    const level = river();
    const e = new Editor(level);
    e.loadDesign(JSON.stringify(level.reference));
    const before = json(e);
    expect(before.piers, 'fixture check: the reference buys a pier').toHaveLength(1);
    const pier = before.piers![0];
    const road = before.members.filter((m) => m.material === 'road');
    expect(road.some((m) => m.a === pier || m.b === pier), 'fixture check: a road member ends on the pier').toBe(true);

    expect(e.clear({ keepRoad: true })).toMatchObject({ ok: true, changed: true });
    const after = json(e);
    expect(after.piers ?? []).toEqual([]);
    expect(after.members.map((m) => m.id)).toEqual(road.map((m) => m.id));
    expect(after.members.every((m) => m.material === 'road')).toBe(true);
    expect(after.members.some((m) => m.a === pier || m.b === pier), 'nothing ends on the sold pier').toBe(false);
    expect(ends(after, level), 'each road member keeps its two ends').toEqual(ends({ ...before, members: road }, level));
    const used = new Set(after.members.flatMap((m) => [m.a, m.b]));
    expect(after.joints.every((j) => used.has(j.id)), 'no joint is left bare').toBe(true);

    e.undo();
    expect(json(e), 'one Undo brings it all back').toEqual(before);
  });

  it('AC-M16-16: on Heavy river\'s reference (two piers): both are sold, and the road runs where it did', () => {
    const level = byId(LEVELS, 'heavy-river') as LevelSpec;
    const e = new Editor(level);
    e.loadDesign(JSON.stringify(level.reference));
    const before = json(e);
    expect(before.piers, 'fixture check: the reference buys two piers').toHaveLength(2);
    const road = before.members.filter((m) => m.material === 'road');
    e.clear({ keepRoad: true });
    const after = json(e);
    expect(after.piers ?? []).toEqual([]);
    expect(after.members.map((m) => m.id)).toEqual(road.map((m) => m.id));
    expect(ends(after, level)).toEqual(ends({ ...before, members: road }, level));
  });

  it('AC-M16-16: buying the pier again attaches the road to it (AC-M13-08)', () => {
    const level = river();
    const e = new Editor(level);
    e.loadDesign(JSON.stringify(level.reference));
    const pier = json(e).piers![0];
    e.clear({ keepRoad: true });
    e.buyPier(pier);
    expect(json(e).members.some((m) => m.a === pier || m.b === pier)).toBe(true);
  });

  it('AC-M16-16: road and a bought pier, nothing else: the button is enabled, and clearing sells the pier', () => {
    const e = new Editor(river());
    e.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    expect(e.hasStructure, 'road alone: nothing to clear').toBe(false);
    e.buyPier('P2');
    expect(e.hasStructure, 'a bought pier is structure').toBe(true);
    expect(e.clear({ keepRoad: true })).toMatchObject({ ok: true, changed: true });
    expect(json(e).piers ?? []).toEqual([]);
    expect(json(e).members).toHaveLength(1);
  });
});
