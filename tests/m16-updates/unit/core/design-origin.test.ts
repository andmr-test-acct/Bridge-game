// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
import { describe, expect, it } from 'vitest';
import { DesignError, emptyDesign, parseDesign, serializeDesign, type Design } from '../../../../src/core/design';
import { Editor } from '../../../../src/core/editor';
import { referenceOf } from '../../../../src/learning/solution';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { byId } from '../../../support/level-ids';

const ANCHORS = ['A1', 'A2', 'A3', 'A4'];
const withOrigin = (origin: unknown) => JSON.stringify({ ...emptyDesign(), origin });

describe('Design origin (M8)', () => {
  it('serialises origin only when it is "solution"', () => {
    expect(serializeDesign(emptyDesign())).not.toContain('origin');
    const d: Design = { ...emptyDesign(), origin: 'solution' };
    expect(JSON.parse(serializeDesign(d)).origin).toBe('solution');
  });

  it('parses "solution" and rejects anything else, naming origin', () => {
    expect(parseDesign(withOrigin('solution'), { anchorIds: ANCHORS }).origin).toBe('solution');
    expect(parseDesign(JSON.stringify(emptyDesign()), { anchorIds: ANCHORS }).origin).toBeUndefined();
    for (const bad of ['player', '', 1, null]) expect(() => parseDesign(withOrigin(bad), { anchorIds: ANCHORS })).toThrow(DesignError);
    expect(() => parseDesign(withOrigin('player'), { anchorIds: ANCHORS })).toThrow(/origin/);
  });
});

describe('Editor origin and loadSolution (M8)', () => {
  const RIVER = byId(LEVELS, 'river-crossing');
  const origin = (e: Editor) => e.design.origin;
  const loaded = () => {
    const e = new Editor(RIVER);
    e.loadSolution(referenceOf(RIVER)!);
    return e;
  };

  it('replaces the design with the marked reference and its piers, as one undo step', () => {
    const e = new Editor(RIVER);
    e.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    const before = e.design;
    expect(e.loadSolution(referenceOf(RIVER)!)).toEqual({ ok: true, changed: true });
    expect(origin(e)).toBe('solution');
    expect(e.isPierBought('P1')).toBe(true);
    e.undo();
    expect(e.design).toEqual(before);
    expect(e.isPierBought('P1')).toBe(false);
    e.redo();
    expect(origin(e)).toBe('solution');
  });

  it('changes nothing when the design already is the solution, however its piers are ordered', () => {
    const e = loaded();
    expect(e.loadSolution(referenceOf(RIVER)!)).toEqual({ ok: true, changed: false });
    expect(e.canUndo).toBe(true);
    e.undo();
    expect(e.canUndo).toBe(false);
  });

  it('keeps the origin through edits and clears it when no members are left', () => {
    const e = loaded();
    e.moveJoint(e.design.joints[0].id, { x: e.design.joints[0].x + 0.1, y: e.design.joints[0].y });
    expect(origin(e)).toBe('solution');
    for (const m of e.design.members) e.deleteMember(m.id);
    expect(e.design.members).toEqual([]);
    expect(origin(e)).toBeUndefined();
    e.undo();
    expect(origin(e)).toBe('solution');
  });

  it('takes the origin from loaded JSON', () => {
    const e = new Editor(RIVER);
    e.loadDesign(JSON.stringify({ ...referenceOf(RIVER)!, origin: 'solution' }));
    expect(origin(e)).toBe('solution');
    e.loadDesign(JSON.stringify(referenceOf(RIVER)!));
    expect(origin(e)).toBeUndefined();
  });

  it('knows when a point is on the span of a member, away from its ends', () => {
    const e = new Editor(RIVER);
    e.addMember({ x: 0, y: 0 }, { x: 2, y: 0 }, 'road');
    expect(e.isOnSpan('M1', { x: 1, y: 0 })).toBe(true);
    expect(e.isOnSpan('M1', { x: 0, y: 0 })).toBe(false);
    expect(e.isOnSpan('M1', { x: 1, y: 0.5 })).toBe(false);
    expect(e.isOnSpan('nope', { x: 1, y: 0 })).toBe(false);
  });
});
