// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
// M8 acceptance: where a design came from (AC-M8-07), and Load into editor as one undoable step (AC-M8-06, at the
// editor level).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   src/core/design.ts: Design gains `origin?: 'solution'` (missing = the player's own design).
//     serializeDesign writes `origin` only when it is 'solution', so own designs serialise byte-for-byte as before M8.
//     parseDesign keeps origin 'solution' and rejects any other value with a DesignError whose message names `origin`.
//   src/core/editor.ts: Editor.loadSolution(design: Design): EditResult
//     replaces the design with a copy marked origin 'solution' (with its piers bought), as one undoable step, through
//     the same commit as loadDesign. Loading when the design already equals the solution changes nothing:
//     { ok: true, changed: false }, and no undo step.
//   Every other edit keeps the current origin (add, split, delete, move, change material, buy or sell a pier); undo
//   and redo bring the origin back with the design. An edit that leaves no members clears the origin (decision 3).
//   Editor.loadDesign(json) takes the origin from the JSON. The origin is part of the saved last design, so it stays
//   across visits and reloads (Game, Progress: AC-M6-15).
//   src/learning/solution.ts: referenceOf(level): Design | null.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesignError, parseDesign, serializeDesign, type Design } from '../../../../src/core/design';
import { Editor, type EditResult } from '../../../../src/core/editor';
import { referenceOf } from '../../../../src/learning/solution';
import { Game } from '../../../../src/game';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { Progress } from '../../../../src/storage/progress';
import { REPO_ROOT } from '../../../support/repo';
import { byId } from '../../../support/level-ids';

type EditorM8 = Editor & { loadSolution(design: Design): EditResult };
const originOf = (d: Design): unknown => (d as Design & { origin?: unknown }).origin;

const WARREN_JSON = fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/designs/balance-warren.json'), 'utf8');
const FIRST = LEVELS[0]; // First crossing: road and wood; anchors A1 (0, 0), A2 (8, 0), A3 (0, −2), A4 (8, −2)
const RIVER = byId(LEVELS, 'river-crossing'); // pier slot P1 at (8, 0); by ID (M11 decision 1)
const editorOn = (level = FIRST) => new Editor(level) as EditorM8;
const anchorIds = (level = FIRST) => [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);

/** An editor with First crossing's solution loaded. */
function loaded(): EditorM8 {
  const e = editorOn();
  expect(e.loadSolution(referenceOf(FIRST)!)).toMatchObject({ ok: true, changed: true });
  return e;
}

describe('AC-M8-07: where a design came from', () => {
  it('AC-M8-07: loadSolution marks the design "solution"; it has the reference’s joints, members and piers', () => {
    const e = loaded();
    const ref = referenceOf(FIRST)!;
    expect(originOf(e.design)).toBe('solution');
    expect(e.design.joints).toEqual(ref.joints);
    expect(e.design.members).toEqual(ref.members);
    const river = editorOn(RIVER);
    river.loadSolution(referenceOf(RIVER)!);
    expect(river.isPierBought('P1')).toBe(true);
    expect(originOf(river.design)).toBe('solution');
  });

  it('AC-M8-07: adding, splitting, deleting, moving and changing material keep the origin', () => {
    const e = loaded();
    const expectSolution = (what: string, r: EditResult) => {
      expect(r, what).toMatchObject({ ok: true });
      expect(originOf(e.design), what).toBe('solution');
    };
    expectSolution('add a member', e.addMember({ x: 0, y: -2 }, { x: 1, y: -1 }, 'wood'));
    const split = e.spanNear({ x: 1, y: 0.02 }, 0.1, 1);
    expect(split, 'fixture check: (1, 0) is on the span of road member M1').toMatchObject({ member: 'M1' });
    expectSolution('split a member', e.addMember({ x: 1, y: -1 }, { x: 1, y: 0 }, 'wood', [split!]));
    expectSolution('move a joint', e.moveJoint('T1', { x: 1.1, y: 1.5 }));
    expectSolution('change a material', e.setMemberMaterial('M13', 'road'));
    expectSolution('delete a member', e.deleteMember('M14'));
    expectSolution('delete a joint', e.deleteJoint('T4'));
    expect(e.design.members.length, 'members are left').toBeGreaterThan(0);
  });

  it('AC-M8-07: buying and selling a pier keep the origin', () => {
    const e = editorOn(RIVER);
    e.loadSolution(referenceOf(RIVER)!);
    expect(e.sellPier('P1')).toMatchObject({ ok: true });
    expect(e.design.members.length, 'members not on the pier are left').toBeGreaterThan(0);
    expect(originOf(e.design)).toBe('solution');
    expect(e.buyPier('P1')).toMatchObject({ ok: true });
    expect(originOf(e.design)).toBe('solution');
  });

  it('AC-M8-07: undo and redo bring the origin back with the design', () => {
    const e = loaded();
    e.addMember({ x: 0, y: -2 }, { x: 1, y: -1 }, 'wood');
    e.undo();
    expect(originOf(e.design)).toBe('solution');
    e.undo();
    expect(originOf(e.design), 'before the load: the empty, own design').toBeUndefined();
    expect(e.design.members).toEqual([]);
    e.redo();
    expect(originOf(e.design)).toBe('solution');
    e.redo();
    expect(originOf(e.design)).toBe('solution');
    expect(e.canRedo).toBe(false);
  });

  // Decision 3: a loaded design stays the solution until it has no members left.
  it('AC-M8-07: an edit that leaves no members clears the origin; undo brings it back', () => {
    const e = loaded();
    const ids = e.design.members.map((m) => m.id);
    for (const id of ids.slice(0, -1)) e.deleteMember(id);
    expect(originOf(e.design), 'one member left: still the solution').toBe('solution');
    e.deleteMember(ids[ids.length - 1]);
    expect(e.design.members).toEqual([]);
    expect(originOf(e.design), 'no members left: your own again').toBeUndefined();
    e.undo();
    expect(originOf(e.design)).toBe('solution');

    // Deleting a joint that takes the last members with it.
    const f = loaded();
    for (const m of f.design.members.filter((q) => q.a !== 'T1' && q.b !== 'T1')) f.deleteMember(m.id);
    expect(f.design.members.every((m) => m.a === 'T1' || m.b === 'T1'), 'fixture check: only T1’s members are left').toBe(true);
    f.deleteJoint('T1');
    expect(f.design.members).toEqual([]);
    expect(originOf(f.design)).toBeUndefined();
  });

  it('AC-M8-07: a design built by hand, even one traced from the reference, is your own', () => {
    const e = editorOn();
    const ref = referenceOf(FIRST)!;
    const pos = new Map([...FIRST.anchors, ...ref.joints].map((p) => [p.id, { x: p.x, y: p.y }]));
    for (const m of ref.members) expect(e.addMember(pos.get(m.a)!, pos.get(m.b)!, m.material), m.id).toMatchObject({ ok: true });
    expect(e.design.members).toHaveLength(ref.members.length);
    expect(originOf(e.design)).toBeUndefined();
  });

  it('AC-M8-07: the origin stays across visits and reloads, because it is part of the saved last design', () => {
    const data = new Map<string, string>();
    const store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
    const ids = LEVELS.map((l) => l.id);
    const game = new Game(undefined, new Progress(store, ids));
    game.openLevel(0);
    (game.editor as EditorM8).loadSolution(referenceOf(FIRST)!);
    game.navigate('levels');
    game.openLevel(0);
    expect(originOf(game.editor.design), 'a new visit').toBe('solution');
    const reloaded = new Game(undefined, new Progress(store, ids));
    reloaded.openLevel(0);
    expect(originOf(reloaded.editor.design), 'after a reload').toBe('solution');
    expect(reloaded.editor.design.members).toEqual(referenceOf(FIRST)!.members);
  });

  it('AC-M8-07: loadDesign takes the origin from the JSON', () => {
    const e = editorOn();
    const ref = referenceOf(FIRST)!;
    e.loadDesign(JSON.stringify({ ...ref, origin: 'solution' }));
    expect(originOf(e.design)).toBe('solution');
    e.loadDesign(JSON.stringify(ref));
    expect(originOf(e.design)).toBeUndefined();
  });

  it('AC-M8-07: origin is serialised only when it is "solution"; own designs serialise exactly as before M8', () => {
    const own = parseDesign(WARREN_JSON, { anchorIds: ['A1', 'A2'] });
    expect(originOf(own)).toBeUndefined();
    const before = JSON.stringify({ schemaVersion: own.schemaVersion, joints: own.joints, members: own.members }, null, 2);
    expect(serializeDesign(own), 'byte-for-byte the M6 form').toBe(before);
    expect(serializeDesign(own)).not.toContain('origin');
    expect(originOf(parseDesign(serializeDesign(own), { anchorIds: ['A1', 'A2'] }))).toBeUndefined();

    const e = loaded();
    const text = serializeDesign(e.design);
    expect(JSON.parse(text).origin).toBe('solution');
    const back = parseDesign(text, { anchorIds: anchorIds() });
    expect(originOf(back)).toBe('solution');
    expect(back).toEqual(e.design);
    expect(e.toJSON()).toBe(text);
  });

  it('AC-M8-07: any other origin is an error that names origin', () => {
    const ref = referenceOf(FIRST)!;
    for (const origin of ['player', 'Solution', '', 42, true]) {
      const json = JSON.stringify({ ...ref, origin });
      expect(() => parseDesign(json, { anchorIds: anchorIds() }), JSON.stringify(origin)).toThrow(DesignError);
      expect(() => parseDesign(json, { anchorIds: anchorIds() }), JSON.stringify(origin)).toThrow(/origin/);
    }
  });
});

describe('AC-M8-06: Load into editor is one undoable step', () => {
  it('AC-M8-06: one undo brings back the design from before, deep-equal, with its piers; redo loads the solution again', () => {
    const e = editorOn(RIVER);
    e.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    e.addMember({ x: 2, y: 0 }, { x: 3, y: 1 }, 'wood');
    const before = e.design;
    const costBefore = e.cost();
    expect(e.loadSolution(referenceOf(RIVER)!)).toMatchObject({ ok: true, changed: true });
    const solutionDesign = e.design;
    expect(e.isPierBought('P1')).toBe(true);
    expect(e.undo()).toBe(true);
    expect(e.design).toEqual(before);
    expect(originOf(e.design)).toBeUndefined();
    expect(e.isPierBought('P1')).toBe(false);
    expect(e.cost()).toBe(costBefore);
    expect(e.redo()).toBe(true);
    expect(e.design).toEqual(solutionDesign);
  });

  it('AC-M8-06: loading when the design already equals the solution changes nothing and adds no undo step', () => {
    const e = loaded();
    const notified: number[] = [];
    e.subscribe(() => notified.push(1));
    expect(e.loadSolution(referenceOf(FIRST)!)).toMatchObject({ ok: true, changed: false });
    expect(notified, 'no change is announced').toEqual([]);
    e.undo();
    expect(e.design.members, 'one undo goes straight back to the empty design').toEqual([]);
    expect(e.canUndo).toBe(false);
  });

  it('AC-M8-06: loadSolution goes through the same commit as loadDesign: it clears redo', () => {
    const e = editorOn();
    e.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    e.undo();
    expect(e.canRedo).toBe(true);
    e.loadSolution(referenceOf(FIRST)!);
    expect(e.canRedo).toBe(false);
    expect(e.canUndo).toBe(true);
  });
});
