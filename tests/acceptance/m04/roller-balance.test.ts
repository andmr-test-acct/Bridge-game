// M4 acceptance: roller supports (AC-M4-25) and the first balancing pass (AC-M4-27, AC-M4-28).
//
// Contract additions:
//   level JSON: anchors[].support?: 'pin' | 'roller' (default 'pin'); parseLevelSpec rejects anything else.
//   src/physics/static/analyse.ts: modelFromDesign maps a roller anchor to { x: false, y: true }.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import { DEFAULT_LEVEL, parseLevelSpec, type LevelSpec } from '../../../src/core/level';
import { MATERIALS } from '../../../src/core/materials';
import { analyseDesign, modelFromDesign } from '../../../src/physics/static/analyse';
import { REPO_ROOT } from '../../support/repo';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
const m4Level = JSON.parse(read('levels/m4-analysis.json'));
const kingPost = (level: LevelSpec) => parseDesign(read('designs/m4-king-post.json'), { anchorIds: level.anchors.map((a) => a.id) });

describe('AC-M4-25: roller supports', () => {
  it('AC-M4-25: levels accept pin or roller supports, defaulting to pin', () => {
    const roller = parseLevelSpec({ ...m4Level, anchors: [m4Level.anchors[0], { ...m4Level.anchors[1], support: 'roller' }] });
    expect(roller.anchors.map((a) => a.support)).toEqual(['pin', 'roller']);
    expect(() => parseLevelSpec({ ...m4Level, anchors: [{ ...m4Level.anchors[0], support: 'hinge' }] })).toThrow(/support/);
  });

  it('AC-M4-25: a roller holds vertically only, so its horizontal reaction is zero', () => {
    const level = parseLevelSpec({ ...m4Level, anchors: [m4Level.anchors[0], { ...m4Level.anchors[1], support: 'roller' }] });
    const model = modelFromDesign(level, kingPost(level));
    expect(model.supports.find((s) => s.node === 'A2')).toMatchObject({ x: false, y: true });
    expect(model.supports.find((s) => s.node === 'A1')).toMatchObject({ x: true, y: true });
    const a = analyseDesign(level, kingPost(level), { loadCase: 'self-weight' });
    expect(a.stable).toBe(true);
    expect(a.reactions.A2.fx).toBe(0);
  });

  it('AC-M4-25: with a roller the deck of a king post carries real tension; on two pins it carries almost none', () => {
    const pins = parseLevelSpec(m4Level);
    const roller = parseLevelSpec({ ...m4Level, anchors: [m4Level.anchors[0], { ...m4Level.anchors[1], support: 'roller' }] });
    const deckPins = analyseDesign(pins, kingPost(pins), { loadCase: 'self-weight' }).members.M1;
    const deckRoller = analyseDesign(roller, kingPost(roller), { loadCase: 'self-weight' }).members.M1;
    expect(Math.abs(deckPins.force)).toBeLessThan(0.01);
    expect(deckRoller.state).toBe('tension');
    expect(deckRoller.force).toBeGreaterThan(1);
  });

  it('AC-M4-25: the sandbox has a roller under its right-bank road-level anchor and pins elsewhere', () => {
    const supports = Object.fromEntries(DEFAULT_LEVEL.anchors.map((a) => [`${a.x},${a.y}`, a.support ?? 'pin']));
    expect(supports).toEqual({ '0,0': 'pin', '12,0': 'roller', '0,-2': 'pin', '12,-2': 'pin' });
  });
});

describe('AC-M4-27: long members buckle', () => {
  it.each(['road', 'wood', 'steel'] as const)('AC-M4-27: %s buckling crossover is 50–90% of its max length', (id) => {
    const m = MATERIALS[id];
    const crossover = Math.PI * Math.sqrt(m.bucklingStiffness / m.compressionCapacity);
    expect(crossover / m.maxLength, `crossover ${crossover.toFixed(2)} m for max ${m.maxLength} m`).toBeGreaterThanOrEqual(0.5);
    expect(crossover / m.maxLength).toBeLessThanOrEqual(0.9);
  });
});

describe('AC-M4-28: materials progress on the reference Warren truss', () => {
  const base = parseLevelSpec(JSON.parse(read('levels/balance-12m.json')));
  const wood = parseDesign(read('designs/balance-warren.json'), { anchorIds: base.anchors.map((a) => a.id) });
  const steel: Design = { ...wood, members: wood.members.map((m) => (m.material === 'wood' ? { ...m, material: 'steel' } : m)) };

  function peak(design: Design, vehicle: 'car' | 'truck' | 'heavy-truck') {
    const a = analyseDesign({ ...base, vehicles: [vehicle] }, design, { loadCase: 'envelope' });
    expect(a.stable).toBe(true);
    return Math.max(...Object.values(a.members).map((m) => m.utilisation));
  }

  it('AC-M4-28: wood + car holds with visible stress (40–90%)', () => {
    const u = peak(wood, 'car');
    expect(u, `peak ${(u * 100).toFixed(0)}%`).toBeGreaterThanOrEqual(0.4);
    expect(u).toBeLessThanOrEqual(0.9);
  });

  it('AC-M4-28: wood + truck would fail (> 100%)', () => {
    expect(peak(wood, 'truck')).toBeGreaterThan(1);
  });

  it('AC-M4-28: steel + truck holds (< 100%)', () => {
    expect(peak(steel, 'truck')).toBeLessThan(1);
  });

  it('AC-M4-28: steel + heavy truck would fail (> 100%)', () => {
    expect(peak(steel, 'heavy-truck')).toBeGreaterThan(1);
  });
});
