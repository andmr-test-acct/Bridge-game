// M27 slice A: the Stone arch walkthrough (AC-M27-05 and 06), in the game's logic. What it looks like is walkthrough.spec.ts.
import { describe, expect, it } from 'vitest';
import { MATERIAL_TIPS } from '../../../src/learning/intros';
import { savedRecord } from '../m17/support/engineer';
import { open, openOn } from '../m23/support/game';

const ARCH = 'stone-arch';
const up = (game: { demoShown: boolean; demoKind: string }) => (game.demoShown ? game.demoKind : null);

describe('AC-M27-05: once, and again if you ask', () => {
  it('AC-M27-05: it plays by itself on an unpassed Stone arch; closing it counts as seen', () => {
    const g = openOn(ARCH);
    expect(up(g.game)).toBe('stone');
    g.game.closeDemo();
    expect(up(g.game)).toBeNull();
    expect(g.seen()).toContain(ARCH);
    g.game.back();
    open(g.game, ARCH);
    expect(up(g.game)).toBeNull();
  });

  it('AC-M27-05: not once the level is passed, but "What’s new here?" opens it', () => {
    const g = openOn(ARCH, { levels: { [ARCH]: savedRecord(1, null) } });
    expect(up(g.game)).toBeNull();
    g.game.askIntro();
    expect(up(g.game)).toBe('stone');
    g.game.closeDemo();
    expect(up(g.game)).toBeNull();
  });

  it('AC-M27-05: it touches nothing of yours', () => {
    const g = openOn(ARCH);
    const { builder, editor } = g.game;
    const before = [editor.design, editor.canUndo, editor.mirror, builder.tool, builder.material, builder.gridSize];
    g.game.closeDemo();
    g.game.askIntro();
    g.game.closeDemo();
    expect([editor.design, editor.canUndo, editor.mirror, builder.tool, builder.material, builder.gridSize]).toEqual(before);
  });
});

describe('AC-M27-06: no repeats', () => {
  it('AC-M27-06: no Stone card and no note about the grid on Stone arch', () => {
    const g = openOn(ARCH);
    expect(g.game.introShown).toBeNull();
    expect(g.game.gridNote).toBe('');
    g.game.closeDemo();
    expect(g.game.introShown).toBeNull();
  });

  it('AC-M27-06: the Stone viaduct keeps its note, and Help still lists Stone', () => {
    const g = openOn('stone-viaduct');
    expect(g.game.gridNote).not.toBe('');
    expect(MATERIAL_TIPS.map((t) => t.title)).toContain('Stone');
  });
});
