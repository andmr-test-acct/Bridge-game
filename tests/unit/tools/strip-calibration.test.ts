// The shipped builds drop each level's `calibration` block (the optimiser's stored result), which the game never reads.
import { describe, expect, it } from 'vitest';
import { stripCalibration } from '../../../tools/lib/strip-calibration';

const level = {
  schemaVersion: 2,
  id: 'x',
  budget: 5000,
  stars: [4000, 3000],
  riverbed: [{ x: 0, y: -5 }],
  pierSlots: [{ x: 4 }],
  calibration: { bestCost: 1234, design: { joints: [] }, seed: 1, steps: 300, optimiser: 2 },
  reference: { joints: [{ x: 0, y: 0 }] },
  hints: ['a', 'b'],
};

describe('stripCalibration', () => {
  it('removes the top-level calibration key and nothing else, in the same order', () => {
    const out = JSON.parse(stripCalibration(JSON.stringify(level))) as Record<string, unknown>;
    expect(out).not.toHaveProperty('calibration');
    const { calibration: _gone, ...rest } = level;
    expect(out).toEqual(rest);
    expect(Object.keys(out)).toEqual(Object.keys(rest));
    for (const k of ['reference', 'hints', 'riverbed', 'pierSlots', 'stars', 'budget']) expect(out[k]).toEqual((level as Record<string, unknown>)[k]);
  });

  it('leaves nested keys called calibration alone', () => {
    const out = JSON.parse(stripCalibration(JSON.stringify({ a: { calibration: 1 }, calibration: 2 }))) as Record<string, unknown>;
    expect(out).toEqual({ a: { calibration: 1 } });
  });

  it('returns a level with no calibration unchanged', () => {
    const text = JSON.stringify({ id: 'y', budget: 1 });
    expect(stripCalibration(text)).toBe(text);
  });

  it('passes invalid JSON and non-objects through unchanged', () => {
    expect(stripCalibration('{ not json')).toBe('{ not json');
    expect(stripCalibration('[1,2]')).toBe('[1,2]');
    expect(stripCalibration('null')).toBe('null');
  });
});
