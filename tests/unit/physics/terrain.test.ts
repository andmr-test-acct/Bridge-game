// Unit: rock contact (AC-M5-25).
import { describe, expect, it } from 'vitest';
import { Terrain } from '../../../src/physics/dynamic/terrain';
import { Simulation } from '../../../src/physics/dynamic/simulation';

const bank = [
  { x: -10, y: 0 },
  { x: 0, y: 0 },
  { x: 0, y: -10 },
  { x: -10, y: -10 },
];

describe('Terrain.penetration', () => {
  const t = new Terrain([bank]);

  it('is null outside the rock and on its surface', () => {
    expect(t.penetration(1, -1)).toBeNull();
    expect(t.penetration(-1, 0)).toBeNull();
    expect(t.penetration(0, -5)).toBeNull();
  });

  it('gives the shortest way out: up through the top, or out through the face', () => {
    const top = t.penetration(-5, -0.2)!;
    expect(top.depth).toBeCloseTo(0.2, 12);
    expect([top.nx, top.ny]).toEqual([0, 1]);
    const face = t.penetration(-0.1, -5)!;
    expect(face.depth).toBeCloseTo(0.1, 12);
    expect(face.nx).toBeCloseTo(1, 12);
  });

  it('lists the corners, and ignores degenerate polygons', () => {
    expect(t.corners()).toHaveLength(4);
    expect(new Terrain([[{ x: 0, y: 0 }]]).empty).toBe(true);
  });
});

describe('joints against the rock', () => {
  it('a joint sliding along the rock is slowed by friction and stops', () => {
    // A lone bar dropped onto a 30° slope slides down it, but friction (0.6 > tan 30°) brings it to rest.
    const slope = [
      { x: -10, y: -10 * Math.tan(Math.PI / 6) - 10 },
      { x: 10, y: 10 * Math.tan(Math.PI / 6) - 10 },
      { x: 10, y: -30 },
      { x: -10, y: -30 },
    ].map((p) => ({ x: p.x, y: p.y + 10 }));
    const sim = new Simulation(
      {
        nodes: [
          { id: 'A', x: 0, y: 0.5 },
          { id: 'B', x: 1, y: 1.1 },
        ],
        members: [{ id: 'm', a: 'A', b: 'B', material: 'steel' }],
        supports: [],
        loads: [],
      },
      { ground: [slope] },
    );
    sim.run(4);
    for (const id of ['A', 'B']) expect(Math.hypot(sim.velocity(id).x, sim.velocity(id).y)).toBeLessThan(0.02);
    expect(sim.position('A').x).toBeGreaterThan(-2);
  });
});
