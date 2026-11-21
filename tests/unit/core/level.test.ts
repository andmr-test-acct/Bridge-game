import { describe, expect, it } from 'vitest';
import { DEFAULT_LEVEL, LevelError, mirrorAxisOf, parseLevelSpec, sceneOf } from '../../../src/core/level';

describe('parseLevelSpec', () => {
  it('accepts the default level and returns a copy', () => {
    const parsed = parseLevelSpec(DEFAULT_LEVEL);
    expect(parsed).toEqual(DEFAULT_LEVEL);
    expect(parsed).not.toBe(DEFAULT_LEVEL);
    parsed.anchors[0].x = 99;
    expect(DEFAULT_LEVEL.anchors[0].x).toBe(0);
  });

  it('fills in defaults for name and anchor type', () => {
    const { name: _name, ...rest } = DEFAULT_LEVEL;
    const parsed = parseLevelSpec({ ...rest, anchors: [{ id: 'A1', x: 0, y: 0 }] });
    expect(parsed.name).toBe('sandbox');
    expect(parsed.anchors[0].type).toBe('rock');
  });

  it.each([
    ['schemaVersion', { schemaVersion: 3 }, /schemaVersion/],
    ['gridSpacing', { gridSpacing: 0 }, /gridSpacing/],
    ['buildArea', { buildArea: { minX: 1, minY: 0, maxX: 0, maxY: 1 } }, /buildArea/],
    ['materials', { materials: ['gold'] }, /materials/],
    ['budget', { budget: -1 }, /budget/],
    ['anchors', { anchors: [{ x: 0, y: 0 }] }, /anchors/],
    ['banks', { terrain: { banks: [{ polygon: [{ x: 0 }] }] } }, /banks/],
  ])('rejects a bad %s', (_name, patch, msg) => {
    expect(() => parseLevelSpec({ ...DEFAULT_LEVEL, ...patch })).toThrow(LevelError);
    expect(() => parseLevelSpec({ ...DEFAULT_LEVEL, ...patch })).toThrow(msg);
  });

  it('rejects non-objects', () => {
    expect(() => parseLevelSpec(null)).toThrow(/not an object/);
  });
});

describe('mirrorAxisOf / sceneOf', () => {
  it('uses the explicit axis when given, else the anchors midpoint', () => {
    expect(mirrorAxisOf(DEFAULT_LEVEL)).toBe(6);
    const { mirrorAxisX: _m, ...noAxis } = DEFAULT_LEVEL;
    expect(mirrorAxisOf({ ...noAxis, anchors: [{ id: 'A', x: 2, y: 0, type: 'rock' }, { id: 'B', x: 10, y: 0, type: 'rock' }] })).toBe(6);
    expect(mirrorAxisOf({ ...noAxis, anchors: [] })).toBe(6); // build area -1..13
  });

  it('exposes terrain as a scene', () => {
    expect(sceneOf(DEFAULT_LEVEL)).toEqual({ banks: DEFAULT_LEVEL.terrain.banks, gridSpacing: 1 });
  });
});

describe('parseLevelSpec: anchors and vehicles (M4)', () => {
  const soil = (extra: Record<string, unknown>) => ({ ...DEFAULT_LEVEL, anchors: [{ id: 'S', x: 0, y: 0, type: 'soil', ...extra }] });

  it('accepts soil anchors with a capacity and known vehicles', () => {
    expect(parseLevelSpec({ ...soil({ capacity: 15 }), vehicles: ['truck'] }).anchors[0].capacity).toBe(15);
  });

  it('rejects soil anchors without a capacity, unknown anchor types and unknown vehicles', () => {
    expect(() => parseLevelSpec(soil({}))).toThrow(/soil anchor S needs a capacity/);
    expect(() => parseLevelSpec({ ...DEFAULT_LEVEL, anchors: [{ id: 'X', x: 0, y: 0, type: 'clay' }] })).toThrow(/unknown type "clay"/);
    expect(() => parseLevelSpec({ ...DEFAULT_LEVEL, vehicles: ['bus'] })).toThrow(/vehicles/);
  });
});

describe('parseLevelSpec: anchor supports (M4)', () => {
  it('defaults supports to pin and keeps rollers', () => {
    const parsed = parseLevelSpec({
      ...DEFAULT_LEVEL,
      anchors: [
        { id: 'P', x: 0, y: 0 },
        { id: 'R', x: 4, y: 0, support: 'roller' },
      ],
    });
    expect(parsed.anchors.map((a) => a.support)).toEqual(['pin', 'roller']);
  });

  it('rejects unknown supports', () => {
    expect(() => parseLevelSpec({ ...DEFAULT_LEVEL, anchors: [{ id: 'X', x: 0, y: 0, support: 'hinge' }] })).toThrow(/support "hinge"/);
  });
});

describe('parseLevelSpec: Test mode timing (M5)', () => {
  it('accepts stallSeconds and timeLimit, and leaves them unset by default', () => {
    expect(parseLevelSpec({ ...DEFAULT_LEVEL, stallSeconds: 3, timeLimit: 30 })).toMatchObject({ stallSeconds: 3, timeLimit: 30 });
    expect(parseLevelSpec(DEFAULT_LEVEL).stallSeconds).toBeUndefined();
  });

  it('rejects non-positive or non-numeric values, naming the field', () => {
    expect(() => parseLevelSpec({ ...DEFAULT_LEVEL, timeLimit: 0 })).toThrow(/timeLimit must be/);
    expect(() => parseLevelSpec({ ...DEFAULT_LEVEL, stallSeconds: '5' })).toThrow(/stallSeconds must be/);
  });
});

describe('parseLevelSpec: vehicle choice (AC-M5-20)', () => {
  it('the sandbox lets the player choose; other levels do not unless they say so', () => {
    expect(DEFAULT_LEVEL.vehicleChoice).toBe(true);
    expect(parseLevelSpec({ ...DEFAULT_LEVEL, vehicleChoice: undefined }).vehicleChoice).toBeUndefined();
    expect(() => parseLevelSpec({ ...DEFAULT_LEVEL, vehicleChoice: 'yes' })).toThrow(/vehicleChoice must be true or false/);
  });
});
