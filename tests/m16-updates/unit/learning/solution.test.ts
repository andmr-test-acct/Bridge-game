// Revised 2026-12-16 for M16b (AC-M16-14), in 'cuts the reference down to the members shown…'.
// Revised 2026-12-16 for M16 (AC-M16-05 to 07, "Frozen copies"): the rivers are the frozen level files of tests/fixtures/m16/before/ (one pier slot, P1, as before); nothing else changes.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { designCost } from '../../../../src/core/design';
import { anchorsWithPiers } from '../../../../src/core/level';
import { loadLevel } from '../../../../src/core/level-schema';
import { firstThirdIds, firstThirdRange, guideParts, partialIds, partialOf, referenceOf, referencePositions, solutionCost } from '../../../../src/learning/solution';
import { LEVELS_FROZEN as LEVELS } from '../../../support/m16-frozen';
import { REPO_ROOT } from '../../../support/repo';
import { byId } from '../../../support/level-ids';

const fixture = (name: string) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels', name), 'utf8')) as Record<string, unknown>;
const HELP = () => loadLevel(fixture('m8-help.json'));
const FIRST = LEVELS[0];
const RIVER = byId(LEVELS, 'river-crossing');

describe('referenceOf', () => {
  it('parses the reference, hands out copies, and is null without one', () => {
    const ref = referenceOf(FIRST)!;
    expect(ref.members).toHaveLength(15);
    ref.members.length = 0;
    expect(referenceOf(FIRST)!.members, 'a copy: the cache is untouched').toHaveLength(15);
    expect(referenceOf(loadLevel(fixture('m6-valid.json')))).toBeNull();
  });

  it('is null for a reference that no longer parses against the level', () => {
    const level = { ...FIRST, reference: { schemaVersion: 1, joints: [], members: [{ id: 'M1', a: 'X', b: 'Y', material: 'wood' }] } };
    expect(referenceOf(level)).toBeNull();
  });
});

describe('the first third of the span', () => {
  it('runs from the road start to a third of the way to its end', () => {
    expect(firstThirdRange(FIRST)).toEqual({ from: 0, to: 8 / 3 });
    expect(firstThirdRange(RIVER)!.to).toBeCloseTo(16 / 3, 9);
  });

  it('lists the reference members whose midpoint is in it, in reference order', () => {
    expect(firstThirdIds(HELP())).toEqual(['M1', 'M5', 'M6', 'M7', 'M13']);
    expect(firstThirdIds(RIVER)).toEqual(['M1', 'M2', 'M3', 'M5', 'M6', 'M7', 'M8', 'M9', 'M13', 'M14']);
  });

  it('is empty without a reference or a road', () => {
    expect(firstThirdIds(loadLevel(fixture('m6-valid.json')))).toEqual([]);
    const { road: _r, ...noRoad } = FIRST;
    void _r;
    expect(firstThirdRange(noRoad as typeof FIRST)).toBeNull();
    expect(firstThirdIds(noRoad as typeof FIRST)).toEqual([]);
  });
});

describe('partialIds, guideParts and partialOf', () => {
  it('uses the override when the level gives one, else the first third; null without hints', () => {
    expect(partialIds(HELP())).toEqual(['M1', 'M5', 'M6', 'M7', 'M13']);
    expect(partialIds(loadLevel({ ...fixture('m8-help.json'), hints: { text: ['a', 'b'], partial: ['M4', 'M2'] } }))).toEqual(['M4', 'M2']);
    const { hints: _h, ...bare } = fixture('m8-help.json');
    void _h;
    expect(partialIds(loadLevel(bare))).toBeNull();
    expect(guideParts(loadLevel(bare), 'partial')).toBeNull();
  });

  it('cuts the reference down to the members shown, their joints and the piers they attach to', () => {
    const parts = guideParts(RIVER, 'partial')!;
    expect(parts.members.map((m) => m.id)).toEqual(partialIds(RIVER));
    // Revised 2026-12-16 for AC-M16-14 (M16b): hint 3 lists every pier the reference buys, though the first third stops short of it.
    expect(parts.piers, 'River crossing’s first third stops short of the pier, but hint 3 shows it').toEqual(['P1']);
    expect(guideParts(RIVER, 'full')!.piers).toEqual(['P1']);
    expect(guideParts(RIVER, 'full')!.members).toHaveLength(30);
    const part = partialOf(RIVER)!;
    expect(part.members).toEqual(parts.members);
    expect(part.piers).toEqual(['P1']);
  });

  it('has no guide at all without a reference', () => {
    expect(guideParts(loadLevel(fixture('m6-valid.json')), 'full')).toBeNull();
  });
});

describe('solutionCost and positions', () => {
  it('adds the piers the reference buys', () => {
    const ref = referenceOf(RIVER)!;
    const members = designCost(ref, anchorsWithPiers(RIVER, ref.piers));
    expect(solutionCost(RIVER)).toBe(members + RIVER.pierSlots![0].cost);
    expect(solutionCost(FIRST)).toBe(designCost(referenceOf(FIRST)!, FIRST.anchors));
    expect(solutionCost(loadLevel(fixture('m6-valid.json')))).toBeNull();
  });

  it('places anchors, pier tops and reference joints', () => {
    const pos = referencePositions(RIVER, referenceOf(RIVER)!);
    expect(pos.get('A1')).toEqual({ x: 0, y: 0 });
    expect(pos.get('P1')).toEqual({ x: 8, y: 0 });
    expect(pos.size).toBeGreaterThan(10);
  });
});
