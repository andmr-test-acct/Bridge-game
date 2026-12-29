// M27 slice A: Lay road on the real-bridge levels (AC-M27-01 and 02). The button in the browser is walkthrough.spec.ts.
import { describe, expect, it } from 'vitest';
import { Editor } from '../../../src/core/editor';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { openOn } from '../m23/support/game';

const PIECES: [string, number][] = [
  ['stone-arch', 6], ['covered-truss', 8], ['stone-viaduct', 12], ['tied-arch', 10], ['railway-truss', 12], ['steel-arch', 12], ['cable-stayed', 16], ['cantilever', 16], ['suspension', 16], // M18d2 revision
];

describe('AC-M27-01: Lay road on the real-bridge levels', () => {
  it.each(PIECES)('AC-M27-01: %s: %i equal pieces of at most 2 m, bank to bank, in one undo step', (id, count) => {
    const level = ALL_LEVELS.find((l) => l.id === id)!;
    const editor = new Editor(level);
    expect(editor.canLayRoad).toBe(true);
    expect(editor.layRoad().changed).toBe(true);
    const { joints, members } = editor.design;
    expect(members.map((m) => m.material)).toEqual(Array(count).fill('road'));
    const at = new Map([...editor.anchors(), ...joints].map((j) => [j.id, j]));
    const lengths = members.map((m) => Math.hypot(at.get(m.b)!.x - at.get(m.a)!.x, at.get(m.b)!.y - at.get(m.a)!.y));
    for (const length of lengths) expect(length).toBeCloseTo(lengths[0], 6);
    expect(lengths[0]).toBeLessThanOrEqual(2);
    expect(lengths.reduce((a, b) => a + b)).toBeCloseTo(level.road!.end.x - level.road!.start.x, 6);
    expect(editor.canLayRoad, 'road is down').toBe(false);
    editor.undo();
    expect(editor.design.members).toHaveLength(0);
    expect(editor.canUndo).toBe(false);
  });

  it('AC-M27-02: no note or warning after you press it', () => {
    const { game } = openOn('stone-arch');
    game.builder.layRoad();
    expect(game.editor.design.members).toHaveLength(6);
    expect(game.builder.message).toBeFalsy();
  });
});
