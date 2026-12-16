// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
// M13 acceptance: buying a pier attaches joints at its top (AC-M13-08), and Editor.clear({ keepRoad }) (the logic of
// AC-M13-10).
//
// Contract (docs/acceptance/M13-usability.md, Conventions "Editor"):
//   Editor.buyPier(id) buys the pier and, in the same undo step, attaches every joint of yours within 1e-6 m of its
//   top: each member at such a joint is re-joined to the pier's anchor, and the joint is removed. The cost changes only
//   by the pier's price. Undo once brings it all back, deep-equal; Redo buys and attaches again. Selling is unchanged.
//   Editor.clear({ keepRoad: true }) removes every member that isn't road and the joints left with no member, and keeps
//   the road, its joints and the bought piers, as one undo step; clear({ keepRoad: false }) is AC-M8-24's Clear.
//   Keeping the road leaves members, so origin 'solution' stays; clearing everything makes the design your own.
// River crossing's pier slot P1 is at (8, 0), $1,500.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import { LEVELS_FROZEN as LEVELS } from '../../support/m16-frozen';
import { byId } from '../../support/level-ids';

type EditorM13 = Editor & { clear(opts: { keepRoad: boolean }): { ok: boolean; changed?: boolean } };
const river = () => byId(LEVELS, 'river-crossing');
const editorWith = (design: unknown) => {
  const e = new Editor(river()) as EditorM13;
  e.loadDesign(JSON.stringify(design));
  return e;
};
const json = (e: Editor) => JSON.parse(JSON.stringify(e.design)) as Design;

/** A deck on River crossing that meets at joint K, built at the pier's top before buying it. */
const AT_TOP = {
  schemaVersion: 1,
  joints: [
    { id: 'J1', x: 6, y: 0 },
    { id: 'K', x: 8, y: 0 },
    { id: 'J2', x: 10, y: 0 },
    { id: 'T', x: 8, y: 1.5 },
  ],
  members: [
    { id: 'M1', a: 'J1', b: 'K', material: 'road' },
    { id: 'M2', a: 'K', b: 'J2', material: 'road' },
    { id: 'M3', a: 'K', b: 'T', material: 'wood' },
    { id: 'M4', a: 'J1', b: 'T', material: 'wood' },
  ],
};

// ---- AC-M13-08 ----

describe('AC-M13-08: buying a pier attaches joints at its top', () => {
  it('AC-M13-08: (fixture check) joint K is at P1’s top, and the pier isn’t bought', () => {
    const slot = river().pierSlots![0];
    expect([slot.id, slot.x, slot.y]).toEqual(['P1', 8, 0]);
    const e = editorWith(AT_TOP);
    expect(e.isPierBought('P1')).toBe(false);
    expect(e.design.joints.find((j) => j.id === 'K')).toMatchObject({ x: 8, y: 0 });
  });

  it('AC-M13-08: buyPier re-joins every member at that joint to the pier, removes the joint, and changes the cost only by the pier’s price', () => {
    const e = editorWith(AT_TOP);
    const cost = e.cost();
    expect(e.buyPier('P1')).toMatchObject({ ok: true });
    expect(e.isPierBought('P1')).toBe(true);
    expect(e.design.joints.map((j) => j.id).sort(), 'K is gone').toEqual(['J1', 'J2', 'T']);
    const ends = Object.fromEntries(e.design.members.map((m) => [m.id, [m.a, m.b]]));
    expect(ends).toEqual({ M1: ['J1', 'P1'], M2: ['P1', 'J2'], M3: ['P1', 'T'], M4: ['J1', 'T'] });
    expect(e.cost() - cost).toBe(1500);
  });

  it('AC-M13-08: several joints at the top are all attached; a joint 1 mm away isn’t', () => {
    const two = structuredClone(AT_TOP);
    two.joints.push({ id: 'K2', x: 8, y: 0 }, { id: 'N', x: 8.001, y: 0 });
    two.members.push({ id: 'M5', a: 'K2', b: 'T', material: 'wood' }, { id: 'M6', a: 'N', b: 'J2', material: 'road' });
    const e = editorWith(two);
    e.buyPier('P1');
    expect(e.design.joints.map((j) => j.id).sort()).toEqual(['J1', 'J2', 'N', 'T']);
    expect(e.design.members.find((m) => m.id === 'M5')).toMatchObject({ a: 'P1', b: 'T' });
    expect(e.design.members.find((m) => m.id === 'M6')).toMatchObject({ a: 'N', b: 'J2' });
  });

  it('AC-M13-08: one Undo brings back the unbought slot, the separate joint and its members, deep-equal; Redo attaches again', () => {
    const e = editorWith(AT_TOP);
    const before = json(e);
    e.buyPier('P1');
    const bought = json(e);
    expect(bought.joints.some((j) => j.id === 'K'), 'K is attached to the pier').toBe(false);
    expect(e.undo()).toBe(true);
    expect(json(e)).toEqual(before);
    expect(e.isPierBought('P1')).toBe(false);
    expect(e.redo()).toBe(true);
    expect(json(e)).toEqual(bought);
  });

  it('AC-M13-08: with no joint at the top, buying is as before; selling still takes the attached members', () => {
    const e = editorWith({ schemaVersion: 1, joints: [{ id: 'J1', x: 6, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' }] });
    const d = json(e);
    e.buyPier('P1');
    expect({ ...json(e), piers: undefined }).toEqual({ ...d, piers: undefined });
    const att = editorWith(AT_TOP);
    att.buyPier('P1');
    expect(att.sellPier('P1')).toMatchObject({ ok: true });
    expect(att.design.members.map((m) => m.id), 'members on the pier go with it').toEqual(['M4']);
  });
});

// ---- AC-M13-10 (the editor) ----

describe('AC-M13-10: Editor.clear({ keepRoad })', () => {
  const WITH_PIER = structuredClone(river().reference) as unknown as Design;

  // Revised 2026-12-16 (AC-M16-16, the user, from the M16a play-test): keeping the road sells the piers too; a road member
  // on the pier's top ends at a free joint there instead. Was: "and keeps the road, its joints and the piers".
  it('AC-M13-10: keepRoad: true removes every member that isn’t road and the joints left bare, keeps the road and its joints, and sells the piers (AC-M16-16), as one undo step', () => {
    const e = editorWith(WITH_PIER);
    const before = json(e);
    expect(before.piers, 'fixture check: the reference buys P1').toEqual(['P1']);
    expect(e.clear({ keepRoad: true })).toMatchObject({ ok: true });
    const after = json(e);
    const road = before.members.filter((m) => m.material === 'road');
    expect(after.members.map((m) => m.id)).toEqual(road.map((m) => m.id));
    const used = new Set(road.flatMap((m) => [m.a, m.b]));
    for (const j of before.joints.filter((q) => used.has(q.id))) expect(after.joints, j.id).toContainEqual(j);
    expect(after.piers ?? []).toEqual([]);
    expect(after.members.some((m) => m.a === 'P1' || m.b === 'P1'), 'nothing ends on the sold pier').toBe(false);
    e.undo();
    expect(json(e), 'one Undo brings it all back').toEqual(before);
  });

  it('AC-M13-10: keepRoad: false clears everything and sells the piers, as AC-M8-24’s Clear', () => {
    const e = editorWith(WITH_PIER);
    e.clear({ keepRoad: false });
    expect(json(e).members).toEqual([]);
    expect(json(e).joints).toEqual([]);
    expect(json(e).piers ?? []).toEqual([]);
  });

  it('AC-M13-10: origin: keeping the road keeps "solution"; clearing everything makes the design your own', () => {
    for (const [keepRoad, origin] of [
      [true, 'solution'],
      [false, undefined],
    ] as const) {
      const e = new Editor(river()) as EditorM13 & { loadSolution(d: Design): unknown };
      e.loadSolution(structuredClone(WITH_PIER));
      expect((e.design as Design & { origin?: string }).origin, 'fixture check: loaded from the solution').toBe('solution');
      e.clear({ keepRoad });
      expect((e.design as Design & { origin?: string }).origin, `keepRoad: ${keepRoad}`).toBe(origin);
    }
  });
});
