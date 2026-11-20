import { describe, expect, it } from 'vitest';
import { BandedMatrix, nullspaceDofs } from '../../../src/physics/static/linalg';

function fromDense(rows: number[][], band: number) {
  const m = new BandedMatrix(rows.length, band);
  rows.forEach((r, i) => r.forEach((v, j) => j <= i && i - j <= band && v !== 0 && m.add(i, j, v)));
  return m;
}

describe('BandedMatrix Cholesky', () => {
  it('solves a symmetric positive-definite banded system', () => {
    // Tridiagonal: [4 1 0; 1 4 1; 0 1 4] x = [6 12 14] → x = [1 2 3]
    const m = fromDense(
      [
        [4, 1, 0],
        [1, 4, 1],
        [0, 1, 4],
      ],
      1,
    );
    expect(m.factor()).toBe(true);
    const x = m.solve(Float64Array.from([6, 12, 14]));
    expect([...x].map((v) => +v.toFixed(12))).toEqual([1, 2, 3]);
  });

  it('can be reused for several right-hand sides', () => {
    const m = fromDense(
      [
        [2, -1],
        [-1, 2],
      ],
      1,
    );
    m.factor();
    expect([...m.solve(Float64Array.from([1, 0]))].map((v) => +v.toFixed(12))).toEqual([2 / 3, 1 / 3].map((v) => +v.toFixed(12)));
    expect([...m.solve(Float64Array.from([0, 3]))].map((v) => +v.toFixed(12))).toEqual([1, 2]);
  });

  it('reports a singular matrix', () => {
    const m = fromDense(
      [
        [1, -1],
        [-1, 1],
      ],
      1,
    );
    expect(m.factor()).toBe(false);
    expect(m.get(1, 1), 'the original matrix survives a failed factorisation').toBe(1);
    expect(() => m.solve(Float64Array.from([1, 1]))).toThrow(/factor/);
  });

  it('rejects entries outside the band and above the diagonal', () => {
    const m = new BandedMatrix(4, 1);
    expect(() => m.add(3, 0, 1)).toThrow(/band/);
    expect(() => m.add(0, 1, 1)).toThrow(/lower/);
    expect(m.get(2, 1)).toBe(0);
  });
});

describe('nullspaceDofs', () => {
  it('finds the DOFs that move in a zero-stiffness mode', () => {
    // DOFs 0,1 coupled by a spring with no support; DOF 2 is grounded.
    const dense = [
      [1, -1, 0],
      [-1, 1, 0],
      [0, 0, 5],
    ];
    expect([...nullspaceDofs(dense)].sort()).toEqual([0, 1]);
  });

  it('returns nothing for a full-rank matrix', () => {
    expect(nullspaceDofs([
      [2, 1],
      [1, 2],
    ]).size).toBe(0);
  });

  it('finds an isolated DOF with zero stiffness', () => {
    expect([...nullspaceDofs([
      [3, 0],
      [0, 0],
    ])]).toEqual([1]);
  });
});
