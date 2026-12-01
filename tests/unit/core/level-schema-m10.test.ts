import { describe, expect, it } from 'vitest';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { rawFixture, starterRaw } from '../../support/validation';

const base = () => rawFixture('fx-medium');
const cal = (c: Record<string, unknown> = {}) => ({ ...base(), calibration: { bestCost: 1821, design: base().reference, seed: 1, steps: 30, optimiser: 1, ...c } });

describe('difficulty and calibration (M10, AC-M10-19)', () => {
  it('both are optional, and the starter levels carry a difficulty', () => {
    expect(validateLevel(base())).toEqual([]);
    const plain = base();
    delete plain.difficulty;
    expect(validateLevel(plain)).toEqual([]);
    expect([1, 2, 3].map((n) => starterRaw(n as 1 | 2 | 3).difficulty)).toEqual([1, 4, 5]); // their places in M11
    expect(loadLevel(cal()).calibration?.bestCost).toBe(1821);
  });

  it('difficulty is a whole number from 1 to 10', () => {
    for (const bad of [0, 11, 2.5, '3', null, -1, Infinity]) expect(validateLevel({ ...base(), difficulty: bad }), String(bad)).toEqual(['difficulty: must be a whole number from 1 to 10']);
    for (const ok of [1, 5, 10]) expect(validateLevel({ ...base(), difficulty: ok })).toEqual([]);
  });

  it('calibration must be an object with a cost, whole seed, positive whole steps and a whole optimiser version', () => {
    expect(validateLevel({ ...base(), calibration: 'x' })).toEqual(['calibration: must be { bestCost, design, seed, steps, optimiser }']);
    expect(validateLevel(cal({ bestCost: -1 }))).toEqual(['calibration.bestCost: must be a cost ≥ 0']);
    expect(validateLevel(cal({ seed: 0.5 }))).toEqual(['calibration.seed: must be a whole number']);
    expect(validateLevel(cal({ steps: 0 }))).toEqual(['calibration.steps: must be a whole number > 0']);
    expect(validateLevel(cal({ optimiser: 'v1' }))).toEqual(['calibration.optimiser: must be a whole number']);
  });

  it('calibration.design is a design the editor would allow: parsed, then held to the reference rules under its own name', () => {
    const errors = validateLevel(cal({ design: { schemaVersion: 1, joints: 'no' } }));
    expect(errors[0]).toMatch(/^calibration\.design: /);
    const long = structuredClone(base().reference) as { members: { material: string; b: string }[]; joints: { x: number }[] };
    long.members[5].material = 'steel';
    const rules = validateLevel(cal({ design: long }));
    expect(rules.some((e) => /^calibration\.design\.members\[5\]: steel isn't allowed on this level/.test(e))).toBe(true);
  });
});
