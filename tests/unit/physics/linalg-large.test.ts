import { describe, expect, it } from 'vitest';
import { nullspaceDofs } from '../../../src/physics/static/linalg';

describe('nullspaceDofs on a large matrix', () => {
  it('works on a matrix with more entries than a function call can take as arguments', () => {
    const n = 400; // 160,000 entries
    const m = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
    m[0][0] = 0;
    expect([...nullspaceDofs(m)]).toEqual([0]);
  });
});
