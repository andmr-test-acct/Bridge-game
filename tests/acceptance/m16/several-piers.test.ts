// M16b acceptance, AC-M16-12: you can buy and sell several piers (no cap but the budget, and the budget doesn't stop you).
//
// Contract: nothing new; Editor.buyPier/sellPier/undo as in M6, hudModel (src/ui/hud.ts) for the over-budget flag the HUD shows.
// The Sell label ("Sell pier ($3,400)") is the toolbar's, in the DOM: it is checked in pier-taps.spec.ts.
// Assumption (see the report): the criterion says "three undos go back to the reference"; loading the reference is itself an undo step
// (Editor.loadDesign commits), so buying P1 and then P3 is undone by TWO undos; a third would unload the reference. The test checks two.
import { describe, expect, it } from 'vitest';
import { serializeDesign } from '../../../src/core/design';
import { Editor } from '../../../src/core/editor';
import { referenceOf } from '../../../src/learning/solution';
import { hudModel } from '../../../src/ui/hud';
import { river } from './support/m16b';

function fromReference() {
  const level = river('river-crossing');
  const e = new Editor(level);
  const ref = referenceOf(level)!;
  e.loadDesign(serializeDesign(ref));
  return { level, e, ref };
}

describe('AC-M16-12: several piers', () => {
  it('AC-M16-12: from the reference (P2 bought), buying P1 and then P3 gives piers [P2, P1, P3] and adds $3,400 and $2,150; undo goes back one step at a time', () => {
    const { e } = fromReference();
    expect(e.design.piers, 'fixture check: the reference buys P2 only').toEqual(['P2']);
    const base = e.cost();
    const loaded = structuredClone(e.design);
    expect(e.buyPier('P1')).toMatchObject({ ok: true });
    expect(e.cost() - base).toBe(3400);
    expect(e.buyPier('P3')).toMatchObject({ ok: true });
    expect(e.cost() - base).toBe(3400 + 2150);
    expect(e.design.piers).toEqual(['P2', 'P1', 'P3']);
    e.undo();
    expect(e.design.piers, 'one undo takes back P3 only').toEqual(['P2', 'P1']);
    expect(e.cost() - base).toBe(3400);
    e.undo();
    expect(e.design.piers, 'the second takes back P1: the reference again').toEqual(['P2']);
    expect(e.design, 'the design as it was after loading the reference').toEqual(loaded);
    expect(e.cost()).toBe(base);
  });

  it('AC-M16-12: the three piers cost $11,762 against a budget of $8,800: allowed, and the HUD says over budget', () => {
    const { level, e } = fromReference();
    expect(e.buyPier('P1')).toMatchObject({ ok: true });
    expect(e.buyPier('P3')).toMatchObject({ ok: true });
    expect(e.cost()).toBe(11762);
    expect(level.budget).toBe(8800);
    const hud = hudModel({ cost: e.cost(), budget: level.budget, members: e.design.members.length });
    expect(hud.overBudget).toBe(true);
    expect([hud.cost, hud.budget]).toEqual(['$11,762', '$8,800']);
  });

  it('AC-M16-12: with three piers and no members, selling one leaves the other two; each sale is one undo step and the cost falls by that pier’s own price', () => {
    const e = new Editor(river('river-crossing'));
    for (const id of ['P2', 'P1', 'P3']) e.buyPier(id);
    const full = e.cost();
    expect(e.sellPier('P1')).toMatchObject({ ok: true });
    expect([...(e.design.piers ?? [])].sort()).toEqual(['P2', 'P3']);
    expect(full - e.cost()).toBe(3400);
    expect(e.sellPier('P2')).toMatchObject({ ok: true });
    expect(e.design.piers).toEqual(['P3']);
    expect(full - e.cost()).toBe(3400 + 2150);
    e.undo();
    e.undo();
    expect([...(e.design.piers ?? [])].sort(), 'two undos put both back').toEqual(['P1', 'P2', 'P3']);
    expect(e.cost()).toBe(full);
  });

  it('AC-M16-12: on Heavy river all five slots can be bought, and the cost is the sum of the five prices', () => {
    const level = river('heavy-river');
    const e = new Editor(level);
    const base = e.cost();
    for (const s of level.pierSlots!) expect(e.buyPier(s.id), s.id).toMatchObject({ ok: true });
    expect(e.cost() - base).toBe(3400 + 1900 + 2650 + 2650 + 1900);
    expect(e.cost(), 'fixture check: five piers cost $12,500, over Heavy river’s $11,450').toBe(12500);
    expect(hudModel({ cost: e.cost(), budget: level.budget, members: 0 }).overBudget).toBe(true);
  });
});
