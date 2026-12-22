// M19a acceptance, slice 3: random edit sequences keep the design sound (AC-M19-07).
//
// Contract (docs/acceptance/M19-usability.md, AC-M19-07). Everything is on Editor (src/core/editor.ts); no builder, tool or button.
//   Exists already: addMember(a, b, material, splits), mirror, moveJoint, deleteMember, deleteJoint, setMemberMaterial, buyPier, sellPier,
//                   clear({ keepRoad }), undo(), redo(), canUndo, canRedo, design, cost(), toJSON(), loadDesign(json), restore(design).
//   From slice 1 (AC-M19-05): layRoad(): EditResult, like the other edits: { ok: true, changed: true } when it laid a road, and when it
//                   didn't, nothing changes and no undo step is added.
//
// The generator, the edits and the invariants are in support/slice3-edits.ts. 20 fixed seeds on each of the three levels, 60 edits each;
// even seeds start from the level's reference design, odd ones from an empty level. The runs are deterministic.
import { isDeepStrictEqual } from 'node:util';
import { describe, expect, it } from 'vitest';
import { emptyDesign, type Design } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import { LEVELS } from '../../../src/levels';
import { byId } from '../../support/level-ids';
import { applyEdit, kindsFor, nextEdit, problems, seeded, type Edit, type EditKind, type LayingEditor } from './support/slice3-edits';

const LEVEL_IDS = ['first-crossing', 'river-crossing', 'last-crossing'] as const;
const SEEDS = Array.from({ length: 20 }, (_, i) => 1901 + i);
const EDITS = 60;

interface Run {
  seed: number;
  /** What went wrong, with everything needed to replay it; null when the sequence was sound. */
  failure: string | null;
  done: Partial<Record<EditKind, number>>;
  rejected: number;
}

function run(levelId: string, seed: number): Run {
  const level = byId(LEVELS, levelId);
  const rnd = seeded(seed);
  const start: Design = seed % 2 === 0 ? (structuredClone(level.reference) as Design) : emptyDesign();
  const editor = new Editor(level) as LayingEditor;
  editor.restore(start);
  // The history as it should be, kept beside the editor's own: the designs undo and redo must bring back.
  const past: Design[] = [];
  const future: Design[] = [];
  const edits: Edit[] = [];
  const out: Run = { seed, failure: null, done: {}, rejected: 0 };
  const must = (ok: boolean, what: string) => {
    if (!ok) throw new Error(what);
  };
  const sound = (when: string) => {
    const found = problems(level, editor.design, editor.cost());
    must(!found.length, `${when}: ${found.join('; ')}`);
  };
  try {
    sound('at the start');
    for (let i = 0; i < EDITS; i++) {
      const before = editor.design;
      const costBefore = editor.cost();
      const edit = nextEdit(editor, rnd);
      edits.push(edit);
      const when = `after edit ${i + 1} (${edit.kind})`;
      const r = applyEdit(editor, edit);
      const after = editor.design;
      if (edit.kind === 'undo' || edit.kind === 'redo') {
        const [from, to] = edit.kind === 'undo' ? [past, future] : [future, past];
        const expected = from.pop();
        must(r.ok === !!expected, `${when}: it ${r.ok ? 'did' : "didn't do"} something, with ${expected ? 'a' : 'no'} step to go to`);
        if (expected) to.push(before);
        must(isDeepStrictEqual(after, expected ?? before), `${when}: the design isn't exactly the one ${expected ? 'on that step' : 'before it'}`);
      } else if (r.ok && r.changed) {
        must(!isDeepStrictEqual(after, before), `${when}: it says it changed the design, but nothing changed`);
        past.push(before);
        future.length = 0;
      } else {
        out.rejected++;
        must(isDeepStrictEqual(after, before) && editor.cost() === costBefore, `${when}: rejected or without effect, but the design or cost changed`);
      }
      if (r.ok && r.changed !== false) out.done[edit.kind] = (out.done[edit.kind] ?? 0) + 1;
      must(editor.canUndo === past.length > 0 && editor.canRedo === future.length > 0, `${when}: canUndo ${editor.canUndo} and canRedo ${editor.canRedo}, with ${past.length} step(s) back and ${future.length} forward`);
      sound(when);
    }

    const final = editor.design;
    const finalCost = editor.cost();
    let steps = 0;
    while (steps <= EDITS && editor.undo()) steps++;
    must(steps === past.length, `undoing everything took ${steps} undos for ${past.length} edits`);
    must(isDeepStrictEqual(editor.design, start), 'undoing every edit does not give the starting design');
    for (let i = 0; i < steps; i++) must(editor.redo(), `redo ${i + 1} of ${steps} did nothing`);
    must(isDeepStrictEqual(editor.design, final) && editor.cost() === finalCost, 'redoing every edit does not give the final design');

    const reopened = new Editor(level);
    reopened.loadDesign(editor.toJSON());
    must(isDeepStrictEqual(reopened.design, final), 'the final design, saved and loaded into a new editor, is not the same');
    must(reopened.cost() === finalCost, `the final design costs ${finalCost}, and ${reopened.cost()} once saved and loaded`);
  } catch (e) {
    out.failure = `${levelId}, seed ${seed}: ${(e as Error).message}\n  start: ${JSON.stringify(start)}\n  edits: ${JSON.stringify(edits)}`;
  }
  return out;
}

const runs = new Map<string, Run[]>();
const runsOn = (levelId: string): Run[] => {
  if (!runs.has(levelId)) runs.set(levelId, SEEDS.map((seed) => run(levelId, seed)));
  return runs.get(levelId)!;
};

/** Under 10 s for all three levels (AC-M19-07); they take well under 1 s together. */
const LIMIT_MS = 3_000;

describe('AC-M19-07: random edit sequences keep the design sound', () => {
  it.each(LEVEL_IDS)(
    'AC-M19-07: %s: 20 seeded sequences of 60 edits: sound after every edit, and exact when undone, redone, and saved and loaded',
    (id) => {
      const failures = runsOn(id).flatMap((r) => r.failure ?? []);
      // The first failure in full (seed, starting design and edit list), to replay it; the rest by count.
      if (failures.length) expect.fail(`${failures.length} of ${SEEDS.length} sequences failed; the first: ${failures[0]}`);
    },
    LIMIT_MS,
  );

  it.each(LEVEL_IDS)('AC-M19-07: (fixture check) %s: every kind of edit was really made at least 4 times, and some were rejected', (id) => {
    const all = runsOn(id);
    for (const kind of kindsFor(byId(LEVELS, id))) {
      expect(all.reduce((s, r) => s + (r.done[kind] ?? 0), 0), `${kind} on ${id}`).toBeGreaterThanOrEqual(4);
    }
    expect(all.reduce((s, r) => s + r.rejected, 0), `rejected edits on ${id}`).toBeGreaterThanOrEqual(20);
  });

  it('AC-M19-07: (fixture check) River crossing has pier slots, and the checks do find an unsound design', () => {
    expect(byId(LEVELS, 'river-crossing').pierSlots?.length, 'pier slots').toBeGreaterThan(0);
    const level = byId(LEVELS, 'first-crossing');
    const bad: Design = {
      schemaVersion: 1,
      joints: [{ id: 'J1', x: 2, y: 0 }, { id: 'J1', x: 5, y: 0 }, { id: 'J2', x: 4, y: 1 }],
      members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' }, { id: 'M1', a: 'J1', b: 'J9', material: 'wood' }, { id: 'M2', a: 'A1', b: 'A1', material: 'wood' }],
    };
    const found = problems(level, bad, NaN).join('; ');
    for (const part of ['joint ID J1 is used twice', 'member ID M1 is used twice', 'joint J2 has no members', "M1 ends at J9, which doesn't exist", 'M2 starts and ends at A1', 'M2 is 0 m long', 'M1 (road) is 5 m long, over 2', 'the cost is NaN']) expect(found).toContain(part);
  });
});
