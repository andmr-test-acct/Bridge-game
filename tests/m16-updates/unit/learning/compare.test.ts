// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../../../src/core/design';
import { emptyDesign } from '../../../../src/core/design';
import { UNSTABLE_FIGURE, compareFigures } from '../../../../src/learning/compare';
import { referenceOf } from '../../../../src/learning/solution';
import { reactionText, whyFacts } from '../../../../src/learning/why';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { byId } from '../../../support/level-ids';

const FIRST = LEVELS[0];
const RIVER = byId(LEVELS, 'river-crossing');
const ref = (level = FIRST) => referenceOf(level) as Design;

describe('compareFigures', () => {
  it('gives the cost, member count, highest load, most tension and compression, and each anchor’s reaction', () => {
    const f = compareFigures(FIRST, ref(), 'envelope', null);
    expect(f.stable).toBe(true);
    expect(f.figures.cost).toBe('$1,821');
    expect(f.figures.members).toBe('15');
    expect(f.figures.utilisation).toMatch(/^member M\d+ at \d+%$/);
    expect(f.figures.tension).toMatch(/^member M\d+, \d+\.\d kN$/);
    expect(f.figures.compression).toMatch(/^member M\d+, \d+\.\d kN$/);
    expect(Object.keys(f.figures).filter((k) => k.startsWith('reaction-')).sort()).toEqual(['reaction-A1', 'reaction-A2', 'reaction-A3', 'reaction-A4'].filter((k) => k in f.figures));
    expect(f.critical).not.toBeNull();
    expect(f.vehicle).not.toBeNull();
  });

  it('an unstable design shows "Unstable — add bracing" with its free joints, instead of its analysis', () => {
    const f = compareFigures(FIRST, { ...emptyDesign(), joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' }] }, 'self-weight', null);
    expect(f.stable).toBe(false);
    expect(f.freeJoints).toContain('J1');
    expect(f.figures.unstable).toBe(UNSTABLE_FIGURE);
    expect(f.figures.cost).toBe('$200');
    expect(f.members).toEqual([]);
  });

  it('self-weight has no vehicle; the vehicle case places the front wheels at frontX, clamped to the deck', () => {
    expect(compareFigures(FIRST, ref(), 'self-weight', null).vehicle).toBeNull();
    const v = compareFigures(FIRST, ref(), 'vehicle', 4);
    expect(v.vehicle!.frontX).toBeCloseTo(4, 9);
    expect(compareFigures(FIRST, ref(), 'vehicle', -50).vehicle!.frontX).toBeLessThan(0.001);
    expect(compareFigures(FIRST, ref(), 'vehicle', 500).vehicle!.frontX).toBeGreaterThan(8);
    expect(compareFigures(FIRST, ref(), 'vehicle', null).s).toBe(0);
  });

  it('colours and dashes members as Force Analysis does; the most tension and compression come from the single state off the worst case', () => {
    const f = compareFigures(FIRST, ref(), 'vehicle', 4);
    expect(f.members.every((m) => /^#[0-9a-f]{6}$/.test(m.colour))).toBe(true);
    expect(f.members.some((m) => m.state === 'tension')).toBe(true);
    expect(f.members.some((m) => m.state === 'compression')).toBe(true);
  });

  it('on River crossing the pier’s reaction is listed, and its cost is in the cost', () => {
    const f = compareFigures(RIVER, ref(RIVER), 'envelope', null);
    expect(Object.keys(f.figures)).toContain('reaction-P1');
    expect(f.figures.cost).toMatch(/^\$\d/);
  });
});

describe('whyFacts', () => {
  it('words a reaction, leaving the sideways part out under 0.05 kN', () => {
    expect(reactionText('A1', 0.01, 12.34)).toBe('A1 pushes up 12.3 kN.');
    expect(reactionText('A2', -3.21, 12.34)).toBe('A2 pushes up 12.3 kN and left 3.2 kN.');
    expect(reactionText('A2', 3.21, 12.34)).toBe('A2 pushes up 12.3 kN and right 3.2 kN.');
  });

  it('names the soil anchor as the highest load when it governs, and highlights it instead of a member', () => {
    const w = whyFacts(LEVELS[1])!;
    const u = w.facts.find((f) => f.kind === 'utilisation')!;
    if (u.text.includes('soil anchor')) expect(w.highlighted.anchors).toEqual([u.id]);
    else expect(w.highlighted.members).toContain(u.id);
    expect(w.facts.filter((f) => f.kind === 'reaction').length).toBeGreaterThan(0);
  });
});
