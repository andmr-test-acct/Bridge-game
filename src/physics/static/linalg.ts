// Small linear-algebra kit for the truss solver: a symmetric banded matrix with
// Cholesky factorisation (fast, reusable for many load cases), and a dense
// rank-revealing elimination used only to explain *why* a matrix is singular.

/** Relative pivot threshold below which a structure counts as a mechanism. */
export const SINGULAR_TOL = 1e-9;

/** Symmetric matrix stored as its lower band: entry (i, j) for 0 ≤ i − j ≤ band. */
export class BandedMatrix {
  /** The matrix as assembled (kept intact so it can be inspected after a failed factorisation). */
  private readonly data: Float64Array;
  /** Cholesky factor L, set by a successful factor(). */
  private factorData: Float64Array | null = null;

  constructor(
    readonly n: number,
    readonly band: number,
  ) {
    this.data = new Float64Array(n * (band + 1));
  }

  private index(i: number, j: number): number {
    if (j > i) throw new Error(`BandedMatrix stores the lower triangle only (got ${i}, ${j})`);
    if (i - j > this.band) throw new Error(`Entry (${i}, ${j}) is outside the band ${this.band}`);
    return i * (this.band + 1) + (i - j);
  }

  get(i: number, j: number): number {
    if (j > i) [i, j] = [j, i];
    return i - j > this.band ? 0 : this.data[this.index(i, j)];
  }

  add(i: number, j: number, v: number): void {
    this.data[this.index(i, j)] += v;
  }

  /** Cholesky (A = L·Lᵀ) into a copy. Returns false if A is not positive definite (a mechanism). */
  factor(): boolean {
    const { n, band } = this;
    const data = Float64Array.from(this.data);
    this.factorData = null;
    const w = band + 1;
    for (let i = 0; i < n; i++) {
      const original = data[i * w];
      for (let j = Math.max(0, i - band); j <= i; j++) {
        let sum = data[i * w + (i - j)];
        for (let k = Math.max(0, i - band, j - band); k < j; k++) sum -= data[i * w + (i - k)] * data[j * w + (j - k)];
        if (i === j) {
          if (!(sum > SINGULAR_TOL * Math.max(original, 1e-300))) return false;
          data[i * w] = Math.sqrt(sum);
        } else {
          data[i * w + (i - j)] = sum / data[j * w];
        }
      }
    }
    this.factorData = data;
    return true;
  }

  /** Solve A·x = b using the factorisation. */
  solve(b: Float64Array): Float64Array {
    const data = this.factorData;
    if (!data) throw new Error('factor() must succeed before solve()');
    const { n, band } = this;
    const w = band + 1;
    const y = Float64Array.from(b);
    for (let i = 0; i < n; i++) {
      let s = y[i];
      for (let k = Math.max(0, i - band); k < i; k++) s -= data[i * w + (i - k)] * y[k];
      y[i] = s / data[i * w];
    }
    for (let i = n - 1; i >= 0; i--) {
      let s = y[i];
      for (let k = i + 1; k <= Math.min(n - 1, i + band); k++) s -= data[k * w + (k - i)] * y[k];
      y[i] = s / data[i * w];
    }
    return y;
  }
}

/**
 * Indices of the DOFs that move in some zero-stiffness mode of a symmetric matrix,
 * found by Gauss–Jordan elimination with column pivoting. Dense; only used when a
 * structure has already been found to be a mechanism.
 */
export function nullspaceDofs(matrix: number[][]): Set<number> {
  const n = matrix.length;
  const a = matrix.map((r) => [...r]);
  // A loop, not Math.max(...): a big structure has more entries than a call can take as arguments.
  let scale = 1e-300;
  for (const r of a) for (const v of r) if (Math.abs(v) > scale) scale = Math.abs(v);
  const tol = SINGULAR_TOL * scale;
  const pivotCols: number[] = [];
  let row = 0;
  for (let col = 0; col < n && row < n; col++) {
    let best = row;
    for (let r = row + 1; r < n; r++) if (Math.abs(a[r][col]) > Math.abs(a[best][col])) best = r;
    if (Math.abs(a[best][col]) <= tol) continue;
    [a[row], a[best]] = [a[best], a[row]];
    const p = a[row][col];
    for (let c = col; c < n; c++) a[row][c] /= p;
    for (let r = 0; r < n; r++) {
      if (r === row || a[r][col] === 0) continue;
      const f = a[r][col];
      for (let c = col; c < n; c++) a[r][c] -= f * a[row][c];
    }
    pivotCols.push(col);
    row++;
  }
  const pivotSet = new Set(pivotCols);
  const moving = new Set<number>();
  for (let free = 0; free < n; free++) {
    if (pivotSet.has(free)) continue;
    // Null vector: x[free] = 1, x[pivot_k] = −a[k][free].
    moving.add(free);
    pivotCols.forEach((pc, k) => {
      if (Math.abs(a[k][free]) > 1e-6) moving.add(pc);
    });
  }
  return moving;
}
